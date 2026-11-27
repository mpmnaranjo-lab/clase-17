import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

// main.ts usa ValidationPipe({ whitelist: true }): solo llegan al servicio
// las propiedades que tienen decoradores de class-validator.
// Los nombres coinciden con las columnas de la tabla "productos".
export class CreateProductoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  // La columna precio es decimal(10,2).
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio: number;

  @IsInt()
  @Min(0)
  stock: number;

  @IsString()
  @IsOptional()
  image: string;

  @IsString()
  @IsOptional()
  descripcion: string;

  @IsBoolean()
  @IsOptional()
  estado: boolean;

  // Id de la categoría a la que pertenece el producto (columna categoriaId).
  @IsInt()
  @IsOptional()
  categoria_id: number;
}
