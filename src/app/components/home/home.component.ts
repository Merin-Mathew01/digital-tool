import { Component, inject, signal, ViewChild } from '@angular/core';
import { ApiServicesService } from '../../services/api-services.service';
// import { switchMap } from 'rxjs';
import { CreateFormGroupArgs, GridComponent, KENDO_GRID, KENDO_GRID_EXCEL_EXPORT, KENDO_GRID_PDF_EXPORT, SaveEvent } from '@progress/kendo-angular-grid';
import { fileExcelIcon, filePdfIcon, SVGIcon } from "@progress/kendo-svg-icons";
import { ExcelExportData } from '@progress/kendo-angular-excel-export';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ChartsModule } from '@progress/kendo-angular-charts';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [KENDO_GRID, KENDO_GRID_EXCEL_EXPORT, KENDO_GRID_PDF_EXPORT, ReactiveFormsModule, ChartsModule, DropDownsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  // for save fn to get grid 
  @ViewChild('grid')
  grid!: GridComponent

  api = inject(ApiServicesService)

  // to store selected file for import
  selected!: File;

  // to store extracted data
  gridData = signal<any[]>([])
  allEmployees = signal<any[]>([])

  // to display grid
  dataLoaded = false

  // for pdf and excel icon
  filePdfIcon: SVGIcon = filePdfIcon;
  fileExcelIcon: SVGIcon = fileExcelIcon;

  fb = inject(FormBuilder)

  // to store pdf extracted text
  // pdfText = ""
  pdfData = signal<any[]>([])
  pdfColumns = signal<any[]>([])

  // to not display the action btns while exporting pdf
  isExporting = false

  // to store and display user details
  username = ""
  role = ""

  route = inject(Router)
  // to store data displayed in chart
  chartData = signal<any[]>([])

  // to store colors for different departments
  departmentColors: { [key: string]: string } = {
    Business: '#43A047',
    Design: '#E91E63',
    Finance: '#FB8C00',
    HR: '#8E24AA',
    IT: '#00ACC1',
    Marketing: '#EC407A',
  }

  // to store departments
  departments = signal<any[]>([])
  selectedDepartment = 'All'


  ngOnInit() {
    this.username = sessionStorage.getItem('username') || ''
    this.role = sessionStorage.getItem('role') || ''
  }

  createFormGroup = (args: CreateFormGroupArgs): FormGroup => {
    const item = args.isNew ? {} : args.dataItem;

    return this.fb.group({
      ID: [Number(item.ID), [Validators.required, Validators.pattern('[0-9 ]*')]],
      Name: [item.Name, [Validators.required, Validators.pattern('[a-zA-Z ]*')]],
      Designation: [item.Designation, [Validators.required, Validators.pattern('[a-zA-Z/ ]*')]],
      Department: [item.Department, [Validators.required, Validators.pattern('[a-zA-Z ]*')]],
      Salary: [Number(item.Salary), [Validators.required, Validators.pattern('[0-9 ]*')]],
      Status: [item.Status]
    })
  }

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

  // fn to upload a excel file
  uploadExcelFile(event: Event) {
    const input = event.target as HTMLInputElement
    if (input.files?.length) {
      const file = input.files[0]
      this.api.uploadExcelAPI(file).subscribe({
        next: (res: any) => {
          this.gridData.set(res.map((emp: any) => this.validateData(emp)))
          this.allEmployees.set(res.map((emp: any) => this.validateData(emp)))
          const dept = ['All', ...new Set(this.gridData().map(emp => emp.Department))]
          this.departments.set(dept)
          this.dataLoaded = true
          this.createBubbleChartData()
          console.log(this.gridData());
        }, error: (reason) => {
          console.log(reason);
        }
      })
    }
  }

  // fn to upload pdf file
  uploadPdfFile(event: Event) {
    const input = event.target as HTMLInputElement
    if (input.files?.length) {
      const file = input.files[0]
      console.log(file);
      
      this.api.uploadPdfAPI(file).subscribe({
        next: (res: any) => {
          console.log(res);
          this.pdfData.set(res.tables)
          console.log(this.pdfData());
          if(this.pdfData().length>0){
            this.pdfColumns.set(res.tables.map((table:any)=>
              Object.keys(table.rows[0]??{}).map(key=>({
                title:key,
                field:key
              }))
            )
              
            )
          }
          
          // this.pdfText = res.text
          // console.log(this.pdfText);
        }, error: (reason) => {
          console.log(reason);
        }
      })
    }
  }

  // search by employee name
  search(event: Event) {
    const searchText = (event.target as HTMLInputElement).value
    if (searchText) {
      this.gridData.set(this.allEmployees().filter(emp => emp.Name.toLowerCase().includes(searchText.toLowerCase())))
    } else {
      this.gridData.set(this.allEmployees())
    }
  }

  // FN TO store data for excel export
  allData = (): ExcelExportData => {
    return { data: this.gridData() }
  }

  validateData(data: any) {
    const validation = {
      ID: !/^\d+$/.test(data.ID),
      Name: !/^[A-Za-z ]+$/.test(data.Name),
      Designation: !/^[A-Za-z/ ]+$/.test(data.Designation),
      Department: !/^[A-Za-z ]+$/.test(data.Department),
      Status: !/^(Pending|Completed|Due|Cancelled)$/i.test(data.Status),
      Salary: !/^\d+(\.\d+)?$/.test(data.Salary || data.Salary <= 5000)
    }

    return { ...data, validation, isInvalid: Object.values(validation).some(value => value) }
    // return data.map((emp:any)=>({
    //   ...emp,validation:{
    //     ID:!/^\d+$/.test(emp.ID),
    //     Name:!/^[A-Za-z ]+$/.test(emp.Name),
    //     Designation:!/^[A-Za-z/ ]+$/.test(emp.Designation),
    //     Department:!/^[A-Za-z ]+$/.test(emp.Department),
    //     Status:!/^(Pending|Completed|Due|Cancelled)$/i.test(emp.Status),
    //     Salary:!/^\d+(\.\d+)?$/.test(emp.Salary || emp.Salary<=5000),
    //   },
    //   isInvalid:!emp.ID || !emp.Name || !emp.Designation || !emp.Department || !emp.Status || !emp.Salary || emp.Salary<=5000
    // }))
  }

  rowClass = (context: any) => ({
    'invalid-row': context.dataItem.isInvalid
  })

  onSave(event: SaveEvent) {
    const data = [...this.gridData()];
    const employee = this.validateData({ ...event.dataItem, ...event.formGroup.value });
    if (event.isNew) {
      data.push(employee)
    } else {
      data[event.rowIndex] = employee;
    }
    this.gridData.set(data);
    this.allEmployees.set(data)
    event.sender.closeRow(event.rowIndex);
  }

  exportPdf() {
    this.isExporting = true
    setTimeout(() => {
      this.grid.saveAsPDF()
      setTimeout(() => {
        this.isExporting = false
      })
    });
  }

  logout() {
    sessionStorage.clear()
    this.route.navigateByUrl('/')
  }

  createBubbleChartData(department: string = "All" ) {
    this.selectedDepartment=department
    let employees = this.gridData()
    if (this.selectedDepartment !== "All") {
      employees=employees.filter(emp=>emp.Department==department)
    }
    const data = employees.map(emp => ({
        x: Number(emp.ID),
        y: Number(emp.Salary),
        size: Number(emp.Salary) / 1000,
        name: emp.Name,
        color: this.departmentColors[emp.Department],
        designation:emp.Designation,
        department:emp.department
      }))
      console.log(data);

      this.chartData.set(data)


  }

}
