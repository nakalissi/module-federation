import { Injectable } from '@angular/core';
import { 
  CanActivate, 
  ActivatedRouteSnapshot, 
  RouterStateSnapshot, 
  Router, 
  UrlTree 
} from '@angular/router';
import { Observable } from 'rxjs';
import { LoginService } from '../services/login.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(
    private loginService: LoginService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    
    // Verificar se o usuário está autenticado
    const currentUser = this.loginService.currentUser;
    
    if (!currentUser) {
      // Não está logado, redirecionar para a página de login
      return this.router.createUrlTree(['/login'], { 
        queryParams: { returnUrl: state.url }
      });
    }

    // Verificar se a rota requer roles específicas
    const requiredRoles = route.data['roles'] as Array<string>;
    
    if (!requiredRoles || requiredRoles.length === 0) {
      // Se não há roles requeridas, apenas verificar se está autenticado
      return true;
    }

    // Verificar se o usuário tem pelo menos uma das roles requeridas
    const hasRequiredRole = requiredRoles.some(role => 
      this.loginService.hasRole(role)
    );

    if (!hasRequiredRole) {
      // Usuário não tem permissão, redirecionar para página de acesso negado
      return this.router.createUrlTree(['/acesso-negado']);
    }

    return true;
  }
}