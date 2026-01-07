import { IsEmail, IsNotEmpty, IsString, IsEnum, MinLength } from "class-validator";
import { Role } from "../../common/role.enum";

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;

  @IsEnum(Role)
  role: Role;
}