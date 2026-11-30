import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio';
import { Category } from './pages/category/category';
import { Compra } from './pages/compra/compra';
import { Perfil } from './pages/perfil/perfil';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Recuperar } from './pages/recuperar/recuperar';
import { SoporteUsuarios } from './pages/soporte-usuarios/soporte-usuarios';
import { SoportePlanes } from './pages/soporte-planes/soporte-planes';
import { AdminRoles } from './pages/admin-roles/admin-roles';
import { ClienteTickets } from './pages/cliente-tickets/cliente-tickets';
import { SoporteTickets } from './pages/soporte-tickets/soporte-tickets';
import { adminGuard } from './guards/admin.guard';
import { supportGuard } from './guards/support.guard';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: '', component: Inicio },
    { path: 'categoria/:slug', component: Category },
    { path: 'vps', redirectTo: 'categoria/vps', pathMatch: 'full' },
    { path: 'contenedores', redirectTo: 'categoria/contenedores', pathMatch: 'full' },
    { path: 'bases-datos', redirectTo: 'categoria/bases-datos', pathMatch: 'full' },
    { path: 'aiops', redirectTo: 'categoria/aiops', pathMatch: 'full' },
    { path: 'compra', component: Compra },
    { path: 'perfil', component: Perfil },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'recuperar', component: Recuperar },
    { path: 'soporte/usuarios', component: SoporteUsuarios, canActivate: [supportGuard] },
    { path: 'soporte/planes', component: SoportePlanes, canActivate: [adminGuard] },
    { path: 'soporte/tickets', component: SoporteTickets, canActivate: [supportGuard] },
    { path: 'cliente/tickets', component: ClienteTickets, canActivate: [authGuard] },
    { path: 'admin/roles', component: AdminRoles, canActivate: [adminGuard] },
    { path: '**', redirectTo: '' }
];
