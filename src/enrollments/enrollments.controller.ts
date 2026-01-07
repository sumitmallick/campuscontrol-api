import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request, ForbiddenException } from "@nestjs/common";
import { EnrollmentsService } from "./enrollments.service";
import { CreateEnrollmentDto } from "./dto/create-enrollment.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { Role } from "../common/role.enum";
import { Enrollment } from "./entities/enrollment.entity";

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.TEACHER)
  @Post()
  async createEnrollment(@Body() createEnrollmentDto: CreateEnrollmentDto): Promise<Enrollment> {
    return this.enrollmentsService.createEnrollment(createEnrollmentDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.TEACHER)
  @Get()
  async findAll(): Promise<Enrollment[]> {
    return this.enrollmentsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('student/:studentId')
  async findEnrollmentsByStudent(@Param('studentId') studentId: string, @Request() req): Promise<Enrollment[]> {
    // Students can only view their own enrollments
    if (req.user.role === Role.STUDENT && req.user.id !== studentId) {
      throw new ForbiddenException('You can only view your own enrollments');
    }
    return this.enrollmentsService.findEnrollmentsByStudent(studentId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  @Get('my-enrollments')
  async findMyEnrollments(@Request() req): Promise<Enrollment[]> {
    return this.enrollmentsService.findEnrollmentsByStudent(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.TEACHER)
  @Get('class/:classId')
  async findEnrollmentsByClass(@Param('classId') classId: string): Promise<Enrollment[]> {
    return this.enrollmentsService.findEnrollmentsByClass(classId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.TEACHER)
  @Patch(':id/grade')
  async updateGrade(@Param('id') id: string, @Body('grade') grade: string): Promise<Enrollment> {
    return this.enrollmentsService.updateGrade(id, grade);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  async deleteEnrollment(@Param('id') id: string): Promise<void> {
    return this.enrollmentsService.deleteEnrollment(id);
  }
}

