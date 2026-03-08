export enum UserType {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export enum GenderType {
  MALE = 'Male',
  FEMALE = 'Female',
}

export enum StatusType {
  TODO = 'ToDo',
  DOING = 'Doing',
  DONE = 'Done',
}

export enum CouponStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum PaymentMethod {
  CARD = 'card',
  WALLET = 'wallet',
  CASH = 'cash',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}


export enum QuestionType {
  MCQ = 'mcq',       
  TRUE_FALSE = 'true_false', 
}

export enum EnrollmentType {
  INSTRUCTOR = 'INSTRUCTOR',
  STUDENT = 'STUDENT',
}