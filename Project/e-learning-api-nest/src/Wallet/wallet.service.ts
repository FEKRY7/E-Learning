import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Wallet } from './wallet.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
  ) { }

  async getUserWallet(userId: number): Promise<Wallet> {
    const wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });

    if (!wallet) {
      throw new BadRequestException('Wallet not found');
    }

    return wallet;
  }

  async payFromWallet(
    userId: number, // UUID
    amount: number,
    manager?: EntityManager
  ): Promise<void> {
    const repo = manager ? manager.getRepository(Wallet) : this.walletRepository;

    const wallet = await repo.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });

    if (!wallet) throw new BadRequestException('Wallet not found');
     console.log('Wallet found:', wallet);
     
    if (wallet.balance < amount) throw new BadRequestException('Insufficient balance');

    wallet.balance -= amount;
    await repo.save(wallet);
  }



  async addToWallet(userId: number, amount: number): Promise<Wallet> {
    const wallet = await this.getUserWallet(userId);
    wallet.balance += amount;
    return this.walletRepository.save(wallet);
  }
}

