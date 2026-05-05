import { IsInt, IsString, IsOptional, MinLength, MaxLength, Min } from 'class-validator';

export class CreateFavoriteDto {
  @IsInt()
  @Min(1)
  pokemonId: number;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
