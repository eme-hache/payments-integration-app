import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsUrl, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Bicycle Helmet' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Safety gear for cycling' })
  @IsString()
  description: string;

  @ApiProperty({ example: 45000 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 'https://example.com/image.png' })
  @IsUrl()
  imageUrl: string;
}
