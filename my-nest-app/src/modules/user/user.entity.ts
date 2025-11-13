import {
  Entity,
  Column,
  ObjectIdColumn,
  BeforeInsert,
  BeforeUpdate,
  Index,
} from 'typeorm';
import { ObjectId } from 'mongodb';
import { Role } from '../../common/enums/role.enum';
import * as bcrypt from 'bcrypt';
import { Exclude, Expose, Transform } from 'class-transformer'; // 👈 thêm Transform

@Entity('users')
export class User {
  @ObjectIdColumn()
  @Transform(({ value }) => value?.toHexString?.() ?? value?.toString() ?? '') // 👈 ép _id sang string
  _id: ObjectId;

  @Expose({ name: 'id' }) // ✅ Hiển thị id thay cho _id trong JSON
  get id(): string {
    return this._id?.toHexString?.() ?? '';
  }

  @Column({ length: 255 })
  fullName: string;

  @Index({ unique: true })
  @Column({ length: 255 })
  email: string;

  @Column()
  @Exclude() // ❌ Ẩn trong response
  password: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.Student,
  })
  role: Role;

  @Column({ nullable: true })
  @Exclude()
  hashedRefreshToken?: string | null;

  @Column({ nullable: true })
  @Exclude()
  resetPasswordToken?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  @Exclude()
  resetPasswordExpires?: Date | null;

  @BeforeInsert()
  async hashPassword() {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  @BeforeUpdate()
  async hashPasswordOnUpdate() {
    // xử lý ở service để tránh hash lặp
  }

  async validatePassword(pass: string): Promise<boolean> {
    return bcrypt.compare(pass, this.password);
  }
}
