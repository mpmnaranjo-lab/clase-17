import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CategoriaService } from '../../services/categoria.service';
import Swal from 'sweetalert2';

interface Categoria {
  id: number;
  nombre: string;
  detalle: string;
}

@Component({
  selector: 'app-categoria',
  templateUrl: './categoria.component.html',
  styleUrl: './categoria.component.css'
})
export class CategoriaComponent implements OnInit {

  private categoriaService = inject(CategoriaService);

  categorias: Categoria[] = [];
  dialog_visible: boolean = false;

  // Clase 16: id de la categoría que se está editando (-1 = nueva categoría)
  categoria_id: number = -1;

  categoriaForm = new FormGroup({
    nombre: new FormControl('', Validators.required),
    detalle: new FormControl('', Validators.required)
  });

  ngOnInit(): void {
    this.getCategorias();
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

  mostrarDialog() {
    this.categoria_id = -1;
    this.categoriaForm.reset({ nombre: '', detalle: '' });
    this.dialog_visible = true;
  }

  guardarCategoria() {
    if (this.categoriaForm.invalid) {
      this.categoriaForm.markAllAsTouched();
      this.alerta('DATOS INCOMPLETOS', 'Ingresa el nombre y el detalle de la categoría.', 'error');
      return;
    }

    if (this.categoria_id > 0) {
      // Modificar
      this.categoriaService.funModificar(this.categoria_id, this.categoriaForm.value).subscribe(
        (res: any) => {
          this.dialog_visible = false;
          this.getCategorias();
          this.categoria_id = -1;
          this.categoriaForm.reset();
          this.alerta('ACTUALIZADO', 'La categoría se modificó con éxito!', 'success');
        },
        (error: any) => {
          this.alerta('ERROR AL ACTUALIZAR', 'Verifica los datos!', 'error');
        }
      );
    } else {
      // Nueva
      this.categoriaService.funGuardar(this.categoriaForm.value).subscribe(
        (res: any) => {
          this.dialog_visible = false;
          this.getCategorias();
          this.categoriaForm.reset();
          this.alerta('REGISTRADO', 'La categoría se creó con éxito!', 'success');
        },
        (error: any) => {
          this.alerta('ERROR AL REGISTRAR', 'Verifica los datos!', 'error');
        }
      );
    }
  }

  editarCategoria(cat: Categoria) {
    this.dialog_visible = true;
    this.categoria_id = cat.id;
    this.categoriaForm.setValue({ nombre: cat.nombre, detalle: cat.detalle ?? '' });
  }

  eliminarCategoria(cat: Categoria) {
    Swal.fire({
      title: '¿Está seguro de eliminar la categoría?',
      text: 'Una vez eliminado no se podrá recuperar!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar!',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.categoriaService.funEliminar(cat.id).subscribe(
          (res: any) => {
            this.alerta('ELIMINADO!', 'Categoría eliminada.', 'success');
            this.getCategorias();
            this.categoria_id = -1;
          },
          (error: any) => {
            this.alerta('ERROR!', 'Error al intentar eliminar.', 'error');
          }
        );
      }
    });
  }

  alerta(title: string, text: string, icon: 'success' | 'error' | 'info' | 'question') {
    Swal.fire({ title, text, icon });
  }
}
