import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {
  constructor(private readonly prisma: PrismaService) {
    // ins
    console.log(this.prisma.user.findMany());
  }

}
