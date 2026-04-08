import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';
import { CreateImageDto } from './dto/create-image.dto';

const prisma = new PrismaClient();

@Injectable()
export class ImageService {
  async createMany(images: CreateImageDto[]): Promise<any[]> {
    const results: any[] = [];

    for (const img of images) {
      // 1. lưu DB trước
      const saved = await prisma.image.create({
        data: img,
      });

      try {
        // 2. upload lên WordPress
        const wpUrl = await this.uploadToWP(img.url);

        // 3. update lại record
        await prisma.image.update({
          where: { id: saved.id },
          data: { wpUrl },
        });

        results.push({ ...saved, wpUrl });
      } catch (error) {
        console.error('UPLOAD ERROR:', error);

        results.push({
          ...saved,
          wpUrl: null,
          error: 'Upload WP failed',
        });
      }
    }

    return results;
  }

  async uploadToWP(imageUrl: string): Promise<string> {
    // lấy ảnh từ internet
    const res = await fetch(imageUrl);

    if (!res.ok) {
      throw new Error('Không fetch được ảnh');
    }

    const buffer = await res.arrayBuffer();

    // detect content-type
    const contentType = res.headers.get('content-type') || 'image/jpeg';

    const username = 'admin';
    const password = 'Vr2K cBJv uiwu WxUf TWg1 l7GK';
    const authHeader =
      'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');

    // gọi API WP
    const wpRes = await fetch(
      'http://localhost:8080/?rest_route=/wp/v2/media',
      {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Disposition': 'attachment; filename="img.jpg"',
          'Content-Type': contentType,
        },
        body: Buffer.from(buffer),
      },
    );

    const text = await wpRes.text();
    console.log('WP RESPONSE:', text);

    if (!wpRes.ok) {
      throw new Error('WP upload failed');
    }

    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch (error) {
      console.error('NOT JSON RESPONSE:', text, error);
      throw new Error('WP trả HTML → sai auth hoặc WP lỗi');
    }

    const sourceUrl =
      typeof data === 'object' && data !== null && 'source_url' in data
        ? (data as { source_url: unknown }).source_url
        : undefined;

    if (typeof sourceUrl !== 'string') {
      throw new Error('WP response không có source_url');
    }

    return sourceUrl;
  }
}
