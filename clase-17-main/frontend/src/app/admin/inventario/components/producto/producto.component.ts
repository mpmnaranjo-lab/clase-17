import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.component.html',
  styleUrl: './producto.component.css'
})
export class ProductoComponent implements OnInit {

  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  // ============================================================
  // INTERRUPTOR:
  //   true  -> muestra datos quemados (simulación de la clase)
  //   false -> muestra los productos reales de PostgreSQL
  // ============================================================
  usarDatosQuemados: boolean = true;

  // Datos quemados (simulación de las diapositivas 54-59: 15 teclados)
  datosQuemados: any[] = Array.from({ length: 15 }, (_, i) => ({
    id: i + 1,
    nombre: 'Teclado',
    precio: 394.96,
    categoria: { id: 5, nombre: 'Electronico' },
    stock: 12,
    image: 'https://hiraoka.com.pe/media/mageplaza/blog/post/c/o/como_elegir_un_teclado.jpg',
    descripción: 'Teclado RGB',
    estado: true
  }));

  products: any[] = [];
  categorias: any[] = [];

  // Columnas usadas por la tabla y por la exportación CSV (dt.exportCSV()).
  cols: any[] = [
    { field: 'id', header: 'Id' },
    { field: 'nombre', header: 'Nombre' },
    { field: 'precio', header: 'Precio' },
    { field: 'categoria.nombre', header: 'Categoria' },
    { field: 'stock', header: 'Stock' },
    { field: 'descripción', header: 'Descripción' },
    { field: 'image', header: 'Imagen' },
    { field: 'estado', header: 'Estado' }
  ];

  dialog_visible: boolean = false;
  producto_id: number = -1;

  productoForm = new FormGroup({
    nombre: new FormControl('', Validators.required),
    precio: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    stock: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    categoria_id: new FormControl<number | null>(null, Validators.required),
    image: new FormControl(''),
    descripción: new FormControl(''),
    estado: new FormControl<boolean>(true)
  });

  ngOnInit(): void {
    this.getProductos();
    this.getCategorias();
  }

  getProductos() {
    if (this.usarDatosQuemados) {
      this.products = this.datosQuemados;
      return;
    }

    this.productoService.funListar().subscribe(
      (res: any) => {
        this.products = res;
      },
      (error: any) => {
        console.log(error);
      }
    );
  }

  getCategorias() {
    this.categoriaService.funListar().subscribe(
      (res: any) => {
        this.categorias = res;
      },
      (error: any) => {
        console.log(error);
      }
    );
  }

  openNew() {
    this.producto_id = -1;
    this.productoForm.reset({
      nombre: '', precio: null, stock: null, categoria_id: null,
      image: '', descripción: '', estado: true
    });
    this.dialog_visible = true;
  }

  editProduct(prod: any) {
    this.producto_id = prod.id;
    this.productoForm.setValue({
      nombre: prod.nombre,
      precio: prod.precio,
      stock: prod.stock,
      categoria_id: prod.categoria ? prod.categoria.id : null,
      image: prod.image ?? '',
      descripción: prod['descripción'] ?? '',
      estado: prod.estado ?? true
    });
    this.dialog_visible = true;
  }

  deleteProduct(prod: any) {
    Swal.fire({
      title: '¿Está seguro de eliminar el producto?',
      text: 'Una vez eliminado no se podrá recuperar!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar!',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoService.funEliminar(prod.id).subscribe(
          (res: any) => {
            this.alerta('ELIMINADO!', 'Producto eliminado.', 'success');
            this.getProductos();
            this.producto_id = -1;
          },
          (error: any) => {
            this.alerta('ERROR!', 'Error al intentar eliminar.', 'error');
          }
        );
      }
    });
  }

  guardarProducto() {
    if (this.productoForm.invalid) {
      this.productoForm.markAllAsTouched();
      this.alerta('DATOS INCOMPLETOS', 'Ingresa nombre, precio, stock y categoría.', 'error');
      return;
    }

    const datos = this.productoForm.value;

    if (this.producto_id > 0) {
      this.productoService.funModificar(this.producto_id, datos).subscribe(
        (res: any) => {
          this.dialog_visible = false;
          this.getProductos();
          this.producto_id = -1;
          this.productoForm.reset();
          this.alerta('ACTUALIZADO', 'El producto se modificó con éxito!', 'success');
        },
        (error: any) => {
          this.alerta('ERROR AL ACTUALIZAR', 'Verifica los datos!', 'error');
        }
      );
    } else {
      this.productoService.funGuardar(datos).subscribe(
        (res: any) => {
          this.dialog_visible = false;
          this.getProductos();
          this.productoForm.reset();
          this.alerta('REGISTRADO', 'El producto se creó con éxito!', 'success');
        },
        (error: any) => {
          this.alerta('ERROR AL REGISTRAR', 'Verifica los datos!', 'error');
        }
      );
    }
  }

  alerta(title: string, text: string, icon: 'success' | 'error' | 'info' | 'question') {
    Swal.fire({ title, text, icon });
  }
}