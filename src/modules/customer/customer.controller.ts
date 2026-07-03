import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { CreateSessionDto } from './dto/create-session.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('customer')
@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new customer' })
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customerService.create(createCustomerDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all customers' })
  findAll() {
    return this.customerService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID' })
  findOne(@Param('id') id: string) {
    return this.customerService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a customer' })
  update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    return this.customerService.update(id, updateCustomerDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a customer' })
  remove(@Param('id') id: string) {
    return this.customerService.remove(id);
  }

  // Address endpoints
  @Post(':id/addresses')
  @ApiOperation({ summary: 'Add an address to customer' })
  addAddress(@Param('id') customerId: string, @Body() createAddressDto: CreateAddressDto) {
    return this.customerService.addAddress(customerId, createAddressDto);
  }

  @Delete(':id/addresses/:addressId')
  @ApiOperation({ summary: 'Remove an address from customer' })
  removeAddress(@Param('id') customerId: string, @Param('addressId') addressId: string) {
    return this.customerService.removeAddress(customerId, addressId);
  }

  // Session endpoints
  @Post(':id/sessions')
  @ApiOperation({ summary: 'Create a session for customer' })
  createSession(@Param('id') customerId: string, @Body() createSessionDto: CreateSessionDto) {
    return this.customerService.createSession(customerId, createSessionDto.token);
  }

  @Delete(':id/sessions/:sessionId')
  @ApiOperation({ summary: 'Remove a session from customer' })
  removeSession(@Param('id') customerId: string, @Param('sessionId') sessionId: string) {
    return this.customerService.removeSession(customerId, sessionId);
  }
}
