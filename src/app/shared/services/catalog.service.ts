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
}

export interface CategoryConfig {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  buttonText: string;
  products: Product[];
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly storageKey = 'usoCloudCatalogCategories';
  private readonly apiUrl = 'http://localhost:3000/planes';

  constructor(private http: HttpClient) {}

  obtenerPlanes(): Observable<PlanApi[]> {
    return this.http.get<PlanApi[]>(this.apiUrl);
  }

  private readonly categories: CategoryConfig[] = [
    {
      slug: 'vps',
      title: 'Categoria: Servidores VPS (Compute)',
      subtitle: 'Instancias virtuales de baja latencia desplegadas en segundos para tus aplicaciones web y APIs.',
      category: 'Servidores VPS',
      buttonText: 'Solicitar Instancia',
      products: [
        {
          nombre: 'USO VPS Nano Linux',
          imagen: 'img/vpsplan1.png',
          alt: 'USO VPS Nano Linux',
          descripcion: 'Servidor virtual con 2 vCPU, 4 GB RAM DDR4 y 50 GB NVMe. Ideal para microservicios ligeros y entornos de prueba.',
          descripcionCorta: 'Servidor virtual con 2 vCPU, 4 GB RAM DDR4 y 50 GB NVMe.',
          precio: '$5.990 /mes',
          tieneDescuento: true,
          textoBadge: 'Descuento: 15% OFF'
        },
        {
          nombre: 'USO VPS Docker Ready',
          imagen: 'img/vpsplan2.png',
          alt: 'USO VPS Docker Ready',
          descripcion: 'Instancia optimizada con 4 vCPU, 8 GB RAM y motor Docker preinstalado lista para integración y despliegue continuo.',
          descripcionCorta: 'Instancia optimizada con Docker preinstalado.',
          precio: '$12.990 /mes',
          tieneDescuento: false,
          textoBadge: 'Sin descuento'
        },
        {
          nombre: 'USO Nodo Dedicado Ryzen',
          imagen: 'img/vpsplan3.png',
          alt: 'USO VPS Standard Linux',
          descripcion: 'Servidor virtual con 8 vCPU, 32 GB RAM DDR4 y 200 GB NVMe. Ideal para aplicaciones web de alto tráfico y bases de datos medianas.',
          descripcionCorta: 'Servidor virtual de alto rendimiento con 8 vCPU y 32 GB RAM.',
          precio: '$29.990 /mes',
          tieneDescuento: true,
          textoBadge: 'Descuento: 20% OFF'
        }
      ]
    },
    {
      slug: 'bases-datos',
      title: 'Categoría: Bases de Datos Gestionadas (DBaaS)',
      subtitle: 'Motores de datos configurados con alta disponibilidad, encriptación y backups automáticos diarios.',
      category: 'Bases de Datos',
      buttonText: 'Desplegar Base de Datos',
      products: [
        {
          nombre: 'USO Cluster PostgreSQL',
          imagen: 'img/db1.png',
          alt: 'USO Cluster PostgreSQL',
          descripcion: 'Base de datos relacional escalable con replicación automática y snapshots diarios incluidos sin costo adicional.',
          descripcionCorta: 'Base de datos relacional con replicación y snapshots diarios.',
          precio: '$8.990 /mes',
          tieneDescuento: false,
          textoBadge: 'Sin descuento'
        },
        {
          nombre: 'USO Motor Oracle / SQL Pro',
          imagen: 'img/db2.png',
          alt: 'USO Motor Transaccional Pro',
          descripcion: 'Instancia de alto rendimiento para sistemas empresariales, ERPs y aplicaciones bancarias con soporte transaccional.',
          descripcionCorta: 'Instancia de alto rendimiento para sistemas empresariales.',
          precio: '$19.990 /mes',
          tieneDescuento: true,
          textoBadge: 'Descuento: 10% OFF'
        },
        {
          nombre: 'USO Redis In-Memory Cache',
          imagen: 'img/db3.png',
          alt: 'USO Redis In-Memory',
          descripcion: 'Almacenamiento clave-valor ultrarrápido en memoria RAM para acelerar consultas de APIs y manejo de sesiones.',
          descripcionCorta: 'Almacenamiento en memoria para acelerar tus APIs.',
          precio: '$4.990 /mes',
          tieneDescuento: false,
          textoBadge: 'Sin descuento'
        }
      ]
    },
    {
      slug: 'contenedores',
      title: 'Categoría: Contenedores y Kubernetes',
      subtitle: 'Orquestación moderna para microservicios en Spring Boot, .NET, Python o Node.js listos para escalar.',
      category: 'Contenedores',
      buttonText: 'Lanzar Contenedor',
      products: [
        {
          nombre: 'USO App Container Individual',
          imagen: 'img/contenedor1.png',
          alt: 'USO App Container',
          descripcion: 'Conecta tu repositorio de GitHub y despliega tu contenedor Docker en 1 clic con certificado SSL automático.',
          descripcionCorta: 'Despliega tu contenedor Docker con SSL automático.',
          precio: '$3.990 /mes',
          tieneDescuento: true,
          textoBadge: 'Descuento: 25% OFF'
        },
        {
          nombre: 'USO Kubernetes Starter',
          imagen: 'img/contenedor2.png',
          alt: 'USO Cluster Kubernetes',
          descripcion: 'Cluster gestionado con 3 nodos trabajadores, balanceador de carga incluido y auto-escalado horizontal de pods.',
          descripcionCorta: 'Cluster gestionado con auto-escalado horizontal.',
          precio: '$24.990 /mes',
          tieneDescuento: false,
          textoBadge: 'Sin descuento'
        },
        {
          nombre: 'USO Private Registry',
          imagen: 'img/contenedor3.png',
          alt: 'USO Container Registry',
          descripcion: 'Repositorio privado de imágenes Docker con escaneo automático de vulnerabilidades en cada subida.',
          descripcionCorta: 'Repositorio privado de imágenes Docker con escaneo automático.',
          precio: '$2.990 /mes',
          tieneDescuento: false,
          textoBadge: 'Sin descuento'
        }
      ]
    },
    {
      slug: 'aiops',
      title: 'Categoría: Ciberseguridad y Monitoreo AIOps',
      subtitle: 'Blindaje perimetral para tus servicios y análisis automatizado de incidentes con Inteligencia Artificial.',
      category: 'Ciberseguridad y AIOps',
      buttonText: 'Activar Protección',
      products: [
        {
          nombre: 'USO Firewall WAF + Anti-DDoS',
          imagen: 'img/aiops1.jpg',
          alt: 'USO Firewall WAF',
          descripcion: 'Mitigación automática de ataques de denegación de servicio y filtrado de inyecciones SQL y XSS en tiempo real.',
          descripcionCorta: 'Protección WAF y mitigación Anti-DDoS en tiempo real.',
          precio: '$7.990 /mes',
          tieneDescuento: false,
          textoBadge: 'Sin descuento'
        },
        {
          nombre: 'USO Monitor IA Log Analyzer',
          imagen: 'img/aiops2.jpg',
          alt: 'USO Monitor IA Log Analyzer',
          descripcion: 'Agente de Inteligencia Artificial que inspecciona los logs de tus servidores, detecta caídas y sugiere la solución exacta.',
          descripcionCorta: 'Análisis inteligente de logs y detección de incidentes.',
          precio: '$9.990 /mes',
          tieneDescuento: true,
          textoBadge: 'Descuento: 30% OFF'
        },
        {
          nombre: 'USO Disaster Recovery Backup',
          imagen: 'img/aiops3.jpg',
          alt: 'USO Disaster Recovery',
          descripcion: 'Replicación continua de tus servidores e imágenes en múltiples zonas geográficas con recuperación en 1 minuto.',
          descripcionCorta: 'Respaldo y recuperación continua de tus servicios.',
          precio: '$5.490 /mes',
          tieneDescuento: false,
          textoBadge: 'Sin descuento'
        }
      ]
    }
  ];

  getCategories(): CategoryConfig[] {
    const savedCategories = localStorage.getItem(this.storageKey);
    return savedCategories
      ? JSON.parse(savedCategories) as CategoryConfig[]
      : this.categories;
  }

  getCategory(slug: string): CategoryConfig | undefined {
    return this.getCategories().find((item) => item.slug === slug);
  }

  saveCategories(categories: CategoryConfig[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(categories));
  }
}
