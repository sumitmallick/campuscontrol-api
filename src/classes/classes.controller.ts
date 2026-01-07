import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request, ForbiddenException } from "@nestjs/common";
import { ClassesService } from "./classes.service";
import { CreateClassDto } from "./dto/create-class.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth.guard";
import { RolesGuard } from "src/common/guards/roles.guard";
import { Roles } from "src/common/decorators/roles.decorator";
import { Role } from "src/common/role.enum";
import { Class } from "./entities/class.entity";

@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.TEACHER)
  @Post()
  async createClass(@Body() createClassDto: CreateClassDto, @Request() req): Promise<Class> {
    // Teachers can only create classes for themselves (automatically assign themselves as class teacher)
    if (req.user.role === Role.TEACHER) {
      createClassDto.teacherId = req.user.id;
    } else if (req.user.role === Role.ADMIN) {
      // Admins must specify teacherId when creating a class
      if (!createClassDto.teacherId) {
        throw new ForbiddenException('Admin must specify teacherId when creating a class');
      }
    }
    return this.classesService.createClass(createClassDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(): Promise<Class[]> {
    return this.classesService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Class> {
    return this.classesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.TEACHER)
  @Patch(':id')
  async updateClass(@Param('id') id: string, @Body() updateData: Partial<Class>, @Request() req): Promise<Class> {
    // Teachers can only update their own classes
    if (req.user.role === Role.TEACHER) {
      const classEntity = await this.classesService.findOne(id);
      if (classEntity.teacherId !== req.user.id) {
        throw new ForbiddenException('You can only update your own classes');
      }
    }
    return this.classesService.updateClass(id, updateData);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  async deleteClass(@Param('id') id: string): Promise<void> {
    return this.classesService.deleteClass(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.TEACHER)
  @Get('teacher/my-classes')
  async getMyClasses(@Request() req): Promise<Class[]> {
    return this.classesService.findClassesByTeacher(req.user.id);
  }
}