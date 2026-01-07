import { IsNotEmpty, IsString, IsOptional } from "class-validator";

export class CreateClassDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  section: string;

  @IsString()
  @IsOptional()
  teacherId?: string; // Optional: automatically set for teachers, required for admins
}