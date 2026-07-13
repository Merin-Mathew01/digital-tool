import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiServicesService {
http = inject(HttpClient)
server_URL = "http://10.15.51.152:5002/api"

loginAPI(body:any){
  return this.http.post(`${this.server_URL}/test`,body)
}

// loginAPI(body:any){
//   return this.http.post('http://10.15.51.144:5037/api/auth/login',body)
// }

// Api calls for permanently store dta in db
// uploadExcelAPI(file:File){
//   const formData = new FormData()
//   formData.append('file',file)
//   return this.http.post(`${this.server_URL}/excel/upload`,formData)
// }

// getEmployeeDataAPI(){
//   return this.http.get(`${this.server_URL}/excel/data`)
// }

uploadExcelAPI(file:File){
  const formData = new FormData()
  formData.append('file',file)
  return this.http.post(`${this.server_URL}/excel/readdata`,formData)
}

// uploadPdfAPI(file:File){
//   const formData = new FormData()
//   formData.append('pdf',file)
//   return this.http.post(`${this.server_URL}/pdf/extract`,formData)
// }

uploadPdfAPI(file:File){
  const formData = new FormData()
  formData.append('file',file)
  return this.http.post('http://10.15.51.144:5037/api/files/upload',formData)
  // return this.http.post(`${this.server_URL}/files/upload`,formData)
}
}
