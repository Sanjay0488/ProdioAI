import { Controller, Get } from '@nestjs/common';
import { AdminRuntimeState, AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('state')
  getState(): AdminRuntimeState {
    return this.adminService.getState();
  }
}
