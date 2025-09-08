import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import * as Sentry from '@sentry/angular';
import { RouterModule } from '@angular/router';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthLibModule } from 'auth-lib';
import { AppComponent } from './app.component';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent as PagesLoginComponent } from './pages/login/login.component';
import { LoginComponent } from './components/login/login.component';
import { AcessoNegadoComponent } from './components/acesso-negado/acesso-negado.component';
import { UploadMediaComponent } from './components/upload-media/upload-media.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { MenuComponent } from './components/menu/menu.component';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { SharedLibModule } from 'projects/shared-lib/src/public-api';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { GlobalErrorHandler } from './errors.middleware';
import { APP_ROUTES } from './app.routes';

Sentry.init({
  dsn: "https://8578a46faf9b8a697a6c67558a2c8427@o4509238731669504.ingest.us.sentry.io/4509238737829888",
  sendDefaultPii: true,
  integrations: [],
  tracesSampleRate: 1.0,
});

@NgModule({
  imports: [
    BrowserModule,
    AuthLibModule,
    SharedLibModule,
    HttpClientModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterModule.forRoot(APP_ROUTES),
    BrowserAnimationsModule,
    ReactiveFormsModule
  ],
  declarations: [
    AppComponent,
    HomeComponent,
    NotFoundComponent,
    MenuComponent,
    PagesLoginComponent,
    LoginComponent,
    AcessoNegadoComponent,
    UploadMediaComponent
  ],
  providers: [
    {
      provide: ErrorHandler,
      useClass: GlobalErrorHandler,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
