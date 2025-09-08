import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

export interface User {
  id?: string;
  email: string;
  name?: string;
  roles: string[];
  token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private csrfToken = localStorage.getItem('csrf_token');
  private apiUrl = 'http://localhost:8000/api'; // URL do servidor backend local
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Verificar se já existe um usuário logado no localStorage
    const storedUser = localStorage.getItem('current_user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        this.currentUserSubject.next(user);
      } catch (e) {
        localStorage.removeItem('current_user');
      }
    }
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  login(username: string, password: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': this.csrfToken || ''
    });

    return this.http.post(`${this.apiUrl}/login`, { email: username, password }, { headers }).pipe(
      tap((response: any) => {
        if (response && response.token) {
          const user: User = {
            email: username,
            roles: response.roles || [],
            token: response.token
          };
          
          // Salvar token e informações do usuário
          localStorage.setItem('jwt_token', response.token);
          localStorage.setItem('current_user', JSON.stringify(user));
          
          // Atualizar o BehaviorSubject
          this.currentUserSubject.next(user);
        }
      })
    );
  }

  logout(): void {
    console.log("Logout");
    // Limpar dados de autenticação
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('current_user');
    this.currentUserSubject.next(null);
  }

  // Verificar se o usuário tem uma role específica
  hasRole(role: string): boolean {
    const user = this.currentUser;
    return user !== null && user.roles && user.roles.includes(role);
  }

  // Obter token CSRF do servidor
  getCsrfToken(): Observable<any> {
    return this.http.get(`${this.apiUrl}/csrf-token`).pipe(
      map(response => {
        if (response && response['csrfToken']) {
          this.csrfToken = response['csrfToken'];
          localStorage.setItem('csrf_token', this.csrfToken);
        }
        return response;
      }),
      catchError(error => {
        console.error('Erro ao obter token CSRF:', error);
        return of({ error: 'Não foi possível obter token CSRF' });
      })
    );
  }

  // Verificar se o token ainda é válido
  validateToken(): Observable<boolean> {
    const token = localStorage.getItem('jwt_token');
    if (!token) {
      return of(false);
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<any>(`${this.apiUrl}/validate-token`, { headers }).pipe(
      map(() => true),
      catchError(() => {
        this.logout();
        return of(false);
      })
    );
  }

  listLambdaFunctions(): Observable<any> {
    const token = localStorage.getItem('jwt_token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get(`${this.apiUrl}/lambda/functions`, { headers }).pipe(
      catchError(error => {
        console.error('Erro ao listar funções Lambda:', error);
        return of({ success: false, error: 'Não foi possível listar as funções Lambda' });
      })
    );
  }
}