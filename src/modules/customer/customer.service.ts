import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomerService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createCustomerDto: CreateCustomerDto) {
    const existing = await this.prisma.customer.findUnique({
      where: { email: createCustomerDto.email },
    });
    if (existing) {
      throw new ConflictException('Customer email already registered');
    }

    const hashedPassword = await bcrypt.hash(createCustomerDto.password || 'password123', 10);

    return this.prisma.customer.create({
      data: {
        email: createCustomerDto.email,
        password: hashedPassword,
        phone: createCustomerDto.phone,
        firstName: createCustomerDto.firstName,
        lastName: createCustomerDto.lastName,
        avatar: createCustomerDto.avatar,
      },
      select: {
        id: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        avatar: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async findAll() {
    return this.prisma.customer.findMany({
      select: {
        id: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        isActive: true,
      },
    });
  }

  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        addresses: true,
        sessions: true,
      },
    });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    return customer;
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto) {
    await this.findOne(id);

    const data: any = { ...updateCustomerDto };
    if (updateCustomerDto.password) {
      data.password = await bcrypt.hash(updateCustomerDto.password, 10);
    }

    return this.prisma.customer.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        avatar: true,
        isActive: true,
        updatedAt: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.customer.delete({
      where: { id },
    });
  }

  // Address features
  async addAddress(customerId: string, createAddressDto: CreateAddressDto) {
    await this.findOne(customerId);
    return this.prisma.customerAddress.create({
      data: {
        customerId,
        ...createAddressDto,
      },
    });
  }

  async removeAddress(customerId: string, addressId: string) {
    await this.findOne(customerId);
    try {
      return await this.prisma.customerAddress.delete({
        where: {
          id: addressId,
          customerId,
        },
      });
    } catch {
      throw new NotFoundException(`Address ${addressId} not found for customer ${customerId}`);
    }
  }

  // Session features
  async createSession(customerId: string, token: string) {
    await this.findOne(customerId);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Session valid for 7 days

    return this.prisma.customerSession.create({
      data: {
        customerId,
        token,
        expiresAt,
      },
    });
  }

  async removeSession(customerId: string, sessionId: string) {
    await this.findOne(customerId);
    try {
      return await this.prisma.customerSession.delete({
        where: {
          id: sessionId,
          customerId,
        },
      });
    } catch {
      throw new NotFoundException(`Session ${sessionId} not found for customer ${customerId}`);
    }
  }
}
