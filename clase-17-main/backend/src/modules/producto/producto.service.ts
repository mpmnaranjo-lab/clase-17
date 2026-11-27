import { Injectable } from '@nestjs/common';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Producto } from './entities/producto.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductoService {

  constructor(@InjectRepository(Producto) private productoRepository: Repository<Producto>){}

  create(createProductoDto: CreateProductoDto) {
    // image, descripcion y estado: valores por defecto si no llegan en la petición.
    const producto = this.convertir(createProductoDto);
    producto.image = producto.image ?? '';
    producto.descripcion = producto.descripcion ?? '';
    producto.estado = producto.estado ?? true;
    return this.productoRepository.save(producto);
  }

  findAll() {
    return this.productoRepository.find({
      relations: { categoria: true },
      order: { id: 'asc' }
    });
  }

  findOne(id: number) {
    return this.productoRepository.findOne({
      where:{
        id:id
      },
      relations: { categoria: true }
    });
  }

  update(id: number, updateProductoDto: UpdateProductoDto) {
    return this.productoRepository.update(id, this.convertir(updateProductoDto));
  }

  remove(id: number) {
    return this.productoRepository.delete(id);
  }

  // El frontend envía categoria_id; en la entidad la relación se llama "categoria".
  private convertir(dto: UpdateProductoDto) {
    const { categoria_id, ...datos } = dto;
    const producto: any = { ...datos };
    if (categoria_id !== undefined) {
      producto.categoria = categoria_id ? { id: categoria_id } : null;
    }
    return producto;
  }
}
