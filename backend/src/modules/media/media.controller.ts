import {
  Controller,
  Post,
  Delete,
  UseGuards,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  Param,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Media')
@Controller('media')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiConsumes('multipart/form-data')
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Param('folder') folder?: string,
  ) {
    return {
      url: await this.mediaService.uploadFile(file, folder),
    };
  }

  @Post('upload-multiple')
  @UseInterceptors(FilesInterceptor('files', 10))
  @ApiOperation({ summary: 'Upload multiple files' })
  @ApiConsumes('multipart/form-data')
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Param('folder') folder?: string,
  ) {
    const urls = await this.mediaService.uploadMultipleFiles(files, folder);
    return { urls };
  }

  @Delete(':fileUrl')
  @ApiOperation({ summary: 'Delete a file' })
  async deleteFile(@Param('fileUrl') fileUrl: string) {
    await this.mediaService.deleteFile(fileUrl);
    return { message: 'File deleted successfully' };
  }
}

