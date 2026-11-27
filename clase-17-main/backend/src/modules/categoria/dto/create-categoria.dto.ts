import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

// main.ts usa ValidationPipe({ whitelist: true }): solo llegan al servicio
// las propiedades que tienen decoradores de class-validator.
export class CreateCategoriaDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  detalle: string;
}
