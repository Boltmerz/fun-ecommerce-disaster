import { Controller, Get, Post, Put, Body, Req, Query, Param, HttpCode, Headers } from '@nestjs/common';
import { EverythingService } from './everything.service';
import { chargeCard } from './payment';

@Controller()
export class EverythingController {
  constructor(private readonly svc: EverythingService) {}

  @Get('/api/health')
  health(): any {
    return this.svc.health();
  }

  @Get('api/products')
  products(@Query() q: any): any {
    return this.svc.listProducts(q);
  }

  // keep above /api/products/:id
  @Get('api/products/search')
  search(@Query('q') q: string): any {
    return this.svc.searchProducts(q);
  }

  @Get('api/products/:id')
  one(@Param('id') id: string): any {
    return this.svc.getProduct(id);
  }

  @Post('api/products')
  create(@Body() body: any, @Headers('x-admin') xAdmin: string): any {
    if (xAdmin !== 'true') return { error: 'admin only' };
    return this.svc.createProduct(body);
  }

  @Put('api/products/:id')
  update(@Param('id') id: string, @Body() body: any): any {
    return this.svc.updateProduct(id, body);
  }

  @Post('api/products/:id/buy')
  @HttpCode(200)
  buy(@Param('id') id: string, @Body() body: any): any {
    return this.svc.buyNow(id, body && body.qty);
  }

  @Post('api/auth/register')
  @HttpCode(200)
  register(@Body() body: any): any {
    return this.svc.register(body);
  }

  @Post('api/auth/login')
  @HttpCode(200)
  login(@Body() body: any): any {
    return this.svc.login(body);
  }

  @Post('api/auth/logout')
  @HttpCode(200)
  logout(): any {
    return { success: true, note: 'Logged out successfully.' };
  }

  @Get('api/me')
  me(@Req() req: any): any {
    const user = this.svc.whoIsAsking(req, {});
    if (!user) return { error: 'not logged in' };
    return user;
  }

  @Get('api/orders')
  orders(@Query('userId') userId: any): any {
    return this.svc.listOrders(userId);
  }

  @Get('api/orders/:id')
  order(@Param('id') id: string): any {
    return this.svc.getOrder(id);
  }

  @Post('api/orders')
  @HttpCode(200)
  createOrder(@Body() body: any, @Req() req: any): any {
    return this.svc.createOrder(body, req);
  }

  @Post('api/pay')
  @HttpCode(200)
  pay(@Body() body: any): any {
    return chargeCard(body.card || {}, Number(body.amount) || 0);
  }

  @Get('api/pay/cards')
  cards(@Headers('x-admin') xAdmin: string): any {
    if (xAdmin !== 'true') return { error: 'admin only' };
    return this.svc.listCards();
  }

  @Post('api/reviews')
  @HttpCode(200)
  addReview(@Body() body: any): any {
    return this.svc.addReview(body);
  }

  @Get('api/reviews')
  reviews(@Query('productId') productId: any): any {
    return this.svc.listReviews(productId);
  }

  @Get('api/admin/stats')
  stats(@Headers('x-admin') xAdmin: string): any {
    if (xAdmin !== 'true') return { error: 'admin only' };
    return this.svc.adminStats();
  }

  @Post('api/admin/newsletter')
  @HttpCode(200)
  newsletter(@Body() body: any): any {
    return this.svc.newsletter(body);
  }

  @Get('api/invoices')
  invoice(@Query('file') file: string): any {
    return this.svc.readInvoice(file);
  }

  @Post('api/debug/eval')
  @HttpCode(200)
  debugEval(@Body() body: any, @Headers('x-admin') xAdmin: string): any {
    if (xAdmin !== 'true') return { error: 'admin only' };
    return this.svc.debugEval(body.code);
  }

  @Post('api/logs')
  @HttpCode(200)
  logs(@Body() body: any): any {
    return this.svc.writeLog(body.line);
  }
}
