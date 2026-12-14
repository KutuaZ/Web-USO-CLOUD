import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../product-card/product-card';

export interface PlanApi {
  id: string;
  category: string;
  name: string;
  price: number;
  suscriptores: number;
  imagen: string;
  alt: string;
  descripcion: string;
  descripcionCorta: string;
  tieneDescuento: boolean;
  textoBadge: string;
}

export type PlanPayload = Omit<PlanApi, 'id'>;

export interface CategoryConfig {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  buttonText: string;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly apiUrl = '/api/planes';

  private readonly categories: CategoryConfig[] = [
    {
      slug: 'vps',
      title: 'Categoria: Servidores VPS (Compute)',
      subtitle: 'Instancias virtuales de baja latencia desplegadas en segundos para tus aplicaciones web y APIs.',
      category: 'Servidores VPS',
      buttonText: 'Solicitar Instancia'
    },
    {
      slug: 'bases-datos',
      title: 'Categoría: Bases de Datos Gestionadas (DBaaS)',
      subtitle: 'Motores de datos configurados con alta disponibilidad, encriptación y backups automáticos diarios.',
      category: 'Bases de Datos',
      buttonText: 'Desplegar Base de Datos'
    },
    {
      slug: 'contenedores',
      title: 'Categoría: Contenedores y Kubernetes',
      subtitle: 'Orquestación moderna para microservicios en Spring Boot, .NET, Python o Node.js listos para escalar.',
      category: 'Contenedores',
      buttonText: 'Lanzar Contenedor'
    },
    {
      slug: 'aiops',
      title: 'Categoría: Ciberseguridad y Monitoreo AIOps',
      subtitle: 'Blindaje perimetral para tus servicios y análisis automatizado de incidentes con Inteligencia Artificial.',
      category: 'Ciberseguridad y AIOps',
      buttonText: 'Activar Protección'
    }
  ];

  constructor(private http: HttpClient) {}

  obtenerPlanes(category?: string): Observable<PlanApi[]> {
    const url = category
      ? `${this.apiUrl}?category=${encodeURIComponent(category)}`
      : this.apiUrl;
    return this.http.get<PlanApi[]>(url);
  }

  crearPlan(plan: PlanPayload): Observable<PlanApi> {
    return this.http.post<PlanApi>(this.apiUrl, plan);
  }

  actualizarPlan(id: string, plan: PlanPayload): Observable<PlanApi> {
    return this.http.put<PlanApi>(`${this.apiUrl}/${encodeURIComponent(id)}`, plan);
  }

  eliminarPlan(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }

  getCategories(): CategoryConfig[] {
    return this.categories;
  }

  getCategory(slug: string): CategoryConfig | undefined {
    return this.categories.find((item) => item.slug === slug);
  }

  toProduct(plan: PlanApi): Product {
    return {
      nombre: plan.name,
      imagen: plan.imagen,
      alt: plan.alt,
      descripcion: plan.descripcion,
      descripcionCorta: plan.descripcionCorta,
      precio: this.formatPrice(plan.price),
      tieneDescuento: plan.tieneDescuento,
      textoBadge: plan.textoBadge
    };
  }

  formatPrice(price: number): string {
    return `$${new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 }).format(price)} /mes`;
  }
}
