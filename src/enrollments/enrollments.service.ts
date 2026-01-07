import { Injectable, NotFoundException, ConflictException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Enrollment } from "./entities/enrollment.entity";
import { CreateEnrollmentDto } from "./dto/create-enrollment.dto";
import { Class } from "../classes/entities/class.entity";
import { User } from "../users/entities/user.entity";
import { Role } from "../common/role.enum";

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment)
    private readonly enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createEnrollment(createEnrollmentDto: CreateEnrollmentDto): Promise<Enrollment> {
    const student = await this.userRepository.findOne({
      where: { id: createEnrollmentDto.studentId, role: Role.STUDENT },
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const classEntity = await this.classRepository.findOne({
      where: { id: createEnrollmentDto.classId },
    });
    if (!classEntity) {
      throw new NotFoundException('Class not found');
    }

    const existing = await this.enrollmentRepository.findOne({
      where: {
        studentId: createEnrollmentDto.studentId,
        classId: createEnrollmentDto.classId,
      },
    });
    if (existing) {
      throw new ConflictException('Student is already enrolled in this class');
    }

    const enrollment = this.enrollmentRepository.create({
      studentId: createEnrollmentDto.studentId,
      classId: createEnrollmentDto.classId,
      grade: createEnrollmentDto.grade,
    });
    return this.enrollmentRepository.save(enrollment);
  }

  async findAll(): Promise<Enrollment[]> {
    return this.enrollmentRepository.find({
      relations: ['student', 'class', 'class.teacher'],
    });
  }

  async findOne(id: string): Promise<Enrollment> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
      relations: ['student', 'class', 'class.teacher'],
    });
    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }
    return enrollment;
  }

  async updateGrade(id: string, grade: string): Promise<Enrollment> {
    await this.enrollmentRepository.update(id, { grade });
    return this.findOne(id);
  }

  async deleteEnrollment(id: string): Promise<void> {
    await this.enrollmentRepository.delete(id);
  }

  async findEnrollmentsByStudent(studentId: string): Promise<Enrollment[]> {
    return this.enrollmentRepository.find({
      where: { studentId },
      relations: ['class', 'class.teacher'],
    });
  }

  async findEnrollmentsByClass(classId: string): Promise<Enrollment[]> {
    return this.enrollmentRepository.find({
      where: { classId },
      relations: ['student'],
    });
  }
}

