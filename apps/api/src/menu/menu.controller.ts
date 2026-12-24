import { Controller, Get, Header } from '@nestjs/common';
import { getMenu, type MenuResponse } from '@don-camaron/shared';

@Controller('menu')
export class MenuController {
  @Get()
  @Header('Cache-Control', 'public, max-age=300')
  menu(): MenuResponse {
    return getMenu();
  }
}
