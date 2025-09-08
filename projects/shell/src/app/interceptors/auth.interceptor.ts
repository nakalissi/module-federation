import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LoginService } from '../services/login.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private loginService: LoginService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Obter o token JWT do localStorage
    const token = localStorage.getItem('jwt_token');
    
    // Se o token existir, adicionar ao cabeçalho Authorization
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    // Adicionar o token CSRF se existir
    const csrfToken = localStorage.getItem('csrf_token');
    if (csrfToken && request.method !== 'GET') {
      request = request.clone({
        setHeaders: {
          'X-CSRF-TOKEN': csrfToken
        }
      });
    }

    // Continuar com a requisição e tratar erros de autenticação
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Se receber erro 401 (Não autorizado) ou 403 (Proibido)
        if (error.status === 401 || error.status === 403) {
          // Fazer logout e redirecionar para a página de login
          this.loginService.logout();
          this.router.navigate(['/login']);
        }
        return throwError(error);
      })
    );
  }
}