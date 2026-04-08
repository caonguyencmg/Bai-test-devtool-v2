import { Body, Controller, Post } from '@nestjs/common';
import { ImageService } from './image.service';
import { CreateImageDto } from './dto/create-image.dto';

@Controller('image')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post()
  create(@Body() images: CreateImageDto[]) {
    return this.imageService.createMany(images);
  }
}
