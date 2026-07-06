import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiServicesService } from '../../services/api-services.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  fb = inject(FormBuilder)
  loginForm:FormGroup
  api=inject(ApiServicesService)
  route=inject(Router)

  constructor(){
    this.loginForm = this.fb.group({
      username:['',[Validators.required, Validators.pattern('[a-zA-Z ]*')]],
      password:['',[Validators.required, Validators.pattern('[a-zA-Z@!$#&0-9]*')]]
    })
  }

  onLogin(){
    if(this.loginForm.valid){
      this.api.loginAPI(this.loginForm.value).subscribe({
        next:((res:any)=>{
          alert(res.message)
          this.route.navigateByUrl('/employees')
        }),
        error:(reason)=>{
          console.log(reason);
        }
      })
    }else{
      alert("Form invalid!!!!")
    }
  }
}
