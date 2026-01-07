import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Class } from "./entities/class.entity";
import { CreateClassDto } from "./dto/create-class.dto";
import { User } from "../users/entities/user.entity";
import { Role } from "../common/role.enum";

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createClass(createClassDto: CreateClassDto): Promise<Class> {
    const teacher = await this.userRepository.findOne({
      where: { id: createClassDto.teacherId, role: Role.TEACHER },
    });
    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }
    const classEntity = this.classRepository.create({
      name: createClassDto.name,
      section: createClassDto.section,
      teacherId: createClassDto.teacherId,
    });
    return this.classRepository.save(classEntity);
  }

  async findAll(): Promise<Class[]> {
    return this.classRepository.find({ relations: ['teacher'] });
  }

  async findOne(id: string): Promise<Class> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
      relations: ['teacher', 'enrollments', 'enrollments.student'],
    });
    if (!classEntity) {
      throw new NotFoundException('Class not found');
    }
    return classEntity;
  }

  async updateClass(id: string, updateData: Partial<Class>): Promise<Class> {
    await this.classRepository.update(id, updateData);
    return this.findOne(id);
  }

  async deleteClass(id: string): Promise<void> {
    await this.classRepository.delete(id);
  }

  async findClassesByTeacher(teacherId: string): Promise<Class[]> {
    return this.classRepository.find({
      where: { teacherId },
      relations: ['enrollments', 'enrollments.student'],
    });
  }
}