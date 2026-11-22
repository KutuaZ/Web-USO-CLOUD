import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { ProductCard } from '../../shared/product-card/product-card';
import { CatalogService, CategoryConfig } from '../../shared/services/catalog.service';

@Component({
  selector: 'app-category',
  imports: [CommonModule, RouterLink, ProductCard],
  templateUrl: './category.html',
  styleUrl: './category.css'
})
export class Category {
  category?: CategoryConfig;

  constructor(
    private router: Router,
    private catalogService: CatalogService,
    private changeDetector: ChangeDetectorRef
  ) {
    this.actualizarCategoria(this.router.url);
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.actualizarCategoria(event.urlAfterRedirects);
      }
    });
  }

  private actualizarCategoria(url: string) {
    const partes = url.split('?')[0].split('/').filter(Boolean);
    const indiceCategoria = partes.indexOf('categoria');
    const slug = indiceCategoria >= 0 ? (partes[indiceCategoria + 1] ?? '') : '';
    this.category = this.catalogService.getCategory(slug);
    this.changeDetector.markForCheck();
  }
}
