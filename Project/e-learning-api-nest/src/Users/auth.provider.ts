import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './users.entity';
import { Repository } from 'typeorm';
import { RegisterDto } from './dtos/register.dto';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';
import { JWTPayloadType } from 'src/untils/types';
import { Token } from 'src/Token/token.entity';
import { MailService } from 'src/mail/mail.service';
import { OtpService } from './otpGenerator.provider';
import * as CryptoJS from 'crypto-js';
import { RefreshTokenDto } from './dtos/RefreshToken.dto';
import { Wallet } from 'src/Wallet/wallet.entity';

@Injectable()
export class AuthProvider {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Token)
    private readonly tokenRepository: Repository<Token>,
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
    private readonly jwtService: JwtService,
    private readonly otpService: OtpService,
    private readonly mailService: MailService,
  ) { }

  // /**
  //  * Creates a new user in the database.
  //  * @param registerDto The user's registration data.
  //  * @returns JWT (access token)
  //  */

  public async SignUp(registerDto: RegisterDto) {
    const { userName, email, password, phone } =
      registerDto;

    // Check if email already exists
    const isEmailExist = await this.usersRepository.findOne({
      where: { email },
    });
    if (isEmailExist) {
      throw new NotFoundException(
        'Email already exists, please choose another one.',
      );
    }

    const hashedPassword = await this.hashPassword(password);

    // Encrypt Phone
    const encryptedPhone = CryptoJS.AES.encrypt(
      phone,
      process.env.CRYPTOKEY,
    ).toString();

    // Generate random OTP 
    const OTP = this.otpService.generateOtpWithExpireDate();

    // Check if email was sent successfully
    let emailSent = false;
    try {
      await this.mailService.sendOtpEmailTemplate(email, OTP.OTPCode);
      emailSent = true;
    } catch (error) {
      console.error('Error sending OTP email:', error);
      emailSent = false;
    }

    const randomBalance = Math.floor(Math.random() * 1000);
    const wallet = this.walletRepository.create({ balance: randomBalance });

    const newUser = this.usersRepository.create({
      userName,
      email,
      password: hashedPassword,
      phone: encryptedPhone,
      OTP: { OTPCode: OTP.OTPCode },
      wallet, 
    });

    await this.usersRepository.save(newUser);

    const payload: JWTPayloadType = {
      id: newUser.id,
      role: newUser.role,
      userName: newUser.userName,
      email: newUser.email
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);
    newUser.refreshToken = refreshToken;

    // Save user first before sending OTP
    await this.usersRepository.save(newUser);

    return {
      message: 'User successfully registered',
      newUser,
      accessToken,
      refreshToken,
      emailSent: emailSent
        ? 'Email sent successfully'
        : 'There is someting Wrong with Email Sender',
    };
  }

  /**
   * Log In user
   * @param loginDto The user's login data.
   * @returns JWT (access token)
   */

  public async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const isEmailExist = await this.usersRepository.findOne({
      where: { email },
    });
    if (!isEmailExist) throw new UnauthorizedException('Email is wrong');

    // Check if the account is deleted
    if (isEmailExist.isDeleted) {
      throw new NotFoundException("account id deleted");
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      isEmailExist.password,
    );
    if (!isPasswordValid) throw new UnauthorizedException('Password is wrong');

    // Check if email is confirmed
    if (!isEmailExist.confirmEmail) {
      const OTP = this.otpService.generateOtpWithExpireDate();

      await this.usersRepository.update(
        { id: isEmailExist.id },
        {
          OTP: {
            OTPCode: OTP.OTPCode,
            expireDate: OTP.expireDate,
          },
          OTPSentTimes: isEmailExist.OTPSentTimes + 1,
        },
      );

      await this.mailService.sendOtpEmailTemplate(email, OTP.OTPCode);

      throw new NotFoundException('Confirm Your Email First, OTP sent');
    }

    const payload: JWTPayloadType = {
      id: isEmailExist.id,
      role: isEmailExist.role,
      userName: isEmailExist.userName,
      email: isEmailExist.email
    };
    const token = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);
    isEmailExist.refreshToken = refreshToken;
    await this.tokenRepository.delete({
      user: { id: isEmailExist.id },
    });
    const AccessToken = this.tokenRepository.create({
      token,
      user: isEmailExist,
    });
    await this.tokenRepository.save(AccessToken);
    isEmailExist.isLoggedIn = true;
    await this.usersRepository.save(isEmailExist);
    return {
      message: 'Sign-in successful',
      token: `Bearer ${token}`,
      Refresh: `Bearer ${refreshToken}`
    };
  }

  public async refreshTokens(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const token = refreshToken.startsWith('Bearer ')
      ? refreshToken.split(' ')[1]
      : refreshToken;

    let decoded: any;

    try {
      decoded = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.usersRepository.findOne({
      where: { id: decoded.id },
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('User not found or refresh token missing');
    }

    if (user.refreshToken !== token) {
      throw new UnauthorizedException('Refresh token mismatch');
    }

    const newPayload: JWTPayloadType = {
      id: user.id,
      role: user.role,
      userName: user.userName,
      email: user.email,
    };

    const newAccessToken = this.generateAccessToken(newPayload);
    const newRefreshToken = this.generateRefreshToken(newPayload);

    user.refreshToken = newRefreshToken;
    await this.usersRepository.save(user);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }



  /**
   *  Hashes the password.
   * @param password  The password to hash.
   * @returns  Hashed password.
   */
  public async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
  }

  /**
   *  Generates JWT token from payload.
   * @param payload  The user's payload.  This should contain the user's id and user type.  For example: { id: 1, userType: 'admin' }.  The JWT library automatically generates
   * @returns  JWT token.
   */

  public generateAccessToken(payload: JWTPayloadType) {
    return this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
  }


  public generateRefreshToken(payload: JWTPayloadType) {
    return this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_EXPIRES_IN2,
    });
  }

}


// if (!isEmailExist.confirmEmail) {
//   const OTP = this.otpService.generateOtpWithExpireDate();

//   isEmailExist.OTP = {
//     OTPCode: OTP.OTPCode,
//     expireDate: OTP.expireDate,
//   };

//   await this.usersRepository.save(isEmailExist);

//   await this.mailService.sendOtpEmailTemplate(email, OTP.OTPCode);

//   throw new NotFoundException('Confirm Your Email First, OTP sent');
// }



