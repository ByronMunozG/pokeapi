import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateFavoriteDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
