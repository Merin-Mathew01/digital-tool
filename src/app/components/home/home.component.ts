import { Component, inject, signal } from '@angular/core';
import { ApiServicesService } from '../../services/api-services.service';
import { switchMap } from 'rxjs';
import { KENDO_GRID } from '@progress/kendo-angular-grid';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [KENDO_GRID],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  api=inject(ApiServicesService)
  selected!:File;
  gridData = signal<any[]>([])
  allEmployees = signal<any[]>([])

  // function to upload and store in db
  // uploadFile(event:Event){
  //   const input = event.target as HTMLInputElement
  //   if(input.files?.length){
  //     const file = input.files[0]
  //     this.api.uploadExcelAPI(file).pipe(
  //       switchMap((res:any)=>{
  //         alert(res.message)
  //         return  this.api.getEmployeeDataAPI()
  //       })).subscribe({
  //         next:(res:any)=>{
  //           this.gridData.set(res)
  //           console.log(this.gridData());
  //         },error:(reason)=>{
  //           console.log(reason);
  //         }
  //       })
  //   }
  // }

  uploadFile(event:Event){
    const input = event.target as HTMLInputElement
    if(input.files?.length){
      const file = input.files[0]
      this.api.uploadExcelAPI(file).subscribe({
          next:(res:any)=>{
            this.gridData.set(res)
            this.allEmployees.set(res)
            console.log(this.gridData());
          },error:(reason)=>{
            console.log(reason);
          }
        })
    }
  }

  search(event:Event){
    const searchText = (event.target as HTMLInputElement).value
    if(searchText){
      this.gridData.set(this.allEmployees().filter(emp=>emp.Name.toLowerCase().includes(searchText.toLowerCase()))) 
    }else{
      this.gridData.set(this.allEmployees())
    }
  }

}
