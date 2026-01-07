import { IsNotEmpty, IsString, IsOptional } from "class-validator";

export class CreateEnrollmentDto {
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @IsString()
  @IsNotEmpty()
  classId: string;

  @IsString()
  @IsOptional()
  grade?: string;
}

