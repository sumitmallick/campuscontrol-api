import { Injectable } from "@nestjs/common";
import { UserService } from "src/users/user.service";
import { JwtService } from "@nestjs/jwt";
import { RegisterDto } from "./dto/register.dto";
import { User } from "src/users/entities/user.entity";
import { Role } from "src/common/role.enum";

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    return this.userService.validateUser(email, password);
  }

  async login(user: User): Promise<{ access_token: string }> {
    const payload = { sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async registerAdmin(registerDto: RegisterDto): Promise<User> {
    return this.userService.createUser({
      ...registerDto,
      role: Role.ADMIN,
    });
  }

  async registerTeacher(registerDto: RegisterDto): Promise<User> {
    return this.userService.createUser({
      ...registerDto,
      role: Role.TEACHER,
    });
  }

  async registerStudent(registerDto: RegisterDto): Promise<User> {
    return this.userService.createUser({
      ...registerDto,
      role: Role.STUDENT,
    });
  }
}