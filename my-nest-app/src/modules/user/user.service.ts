import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ObjectId } from 'mongodb';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}
  async findManyByIds(ids: ObjectId[]): Promise<User[]> {
    if (!ids || ids.length === 0) {
      return [];
    }
    return this.userRepository.find({
      where: {
        _id: { $in: ids } as any,
      },
      // Chúng ta nên loại bỏ các trường nhạy cảm
      select: ['_id', 'fullName', 'email'],
    });
  }
  // 🧩 Tạo mới user
  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const user = this.userRepository.create(createUserDto);
    return this.userRepository.save(user);
  }

  // 🧩 Lấy danh sách user
  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  // 🧩 Tìm user theo ID
  async findOneById(id: string): Promise<User> {
    if (!ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID format');
    }

    const user = await this.userRepository.findOne({
      where: { _id: new ObjectId(id) as any },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  // 🧩 Tìm user theo email
  async findOneByEmail(email: string): Promise<User | undefined> {
    const user = await this.userRepository.findOne({ where: { email } });
    return user ?? undefined;
  }

  // 🧩 Cập nhật user
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOneById(id);

    if (updateUserDto.password) {
      user.password = await bcrypt.hash(updateUserDto.password, 10);
      delete updateUserDto.password;
    }

    Object.assign(user, updateUserDto);

    return this.userRepository.save(user);
  }

  // 🧩 Xóa user
  async remove(id: string): Promise<void> {
    const user = await this.findOneById(id);
    await this.userRepository.remove(user);
  }

  // 🔐 --- Các hàm hỗ trợ Auth (JWT, Refresh Token) ---

  async setRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.userRepository.update(
      { _id: new ObjectId(userId) as any },
      { hashedRefreshToken: hashedRefreshToken ?? undefined },
    );
  }

  async removeRefreshToken(userId: string): Promise<void> {
    await this.userRepository.update(
      { _id: new ObjectId(userId) as any },
      { hashedRefreshToken: undefined },
    );
  }

  async save(user: User): Promise<User> {
    return this.userRepository.save(user);
  }

  // 🧩 Reset password token
  async findByResetToken(token: string): Promise<User | undefined> {
    const user = await this.userRepository.findOne({
      where: {
        resetPasswordToken: token,
        // TypeORM không hỗ trợ trực tiếp $gt => dùng MoreThan()
        resetPasswordExpires: { $gt: new Date() } as any,
      },
    });
    return user ?? undefined;
  }
  /**
   * (HÀM MỚI) Đếm số lượng user theo tiêu chí
   */
  async count(criteria: any = {}): Promise<number> {
    // Lấy MongoEntityManager nếu dùng MongoDB
    const mongoManager = this.dataSource.mongoManager;

    // Dùng cú pháp MongoDB native
    return mongoManager.count(User, criteria);
  }
}
