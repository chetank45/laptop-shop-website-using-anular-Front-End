import { Component, OnInit } from '@angular/core';
import { ServicesService } from '../services.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LaptopService } from '../laptop.service';
import { Laptop } from '../laptop';


@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent implements OnInit {
  products: any[] = [];

  p: number = 1;
  count: number = 8;
  searchText: string = '';
  brandFilter: string = 'All';
  
  laptop!:Laptop[];
  route: ActivatedRoute | null | undefined;
  constructor(private laptopService:LaptopService,private router:Router)
  {}

  get brands(): string[] {
    const set = new Set<string>();
    (this.laptop || []).forEach(l => { if (l.brand) { set.add(l.brand); } });
    return ['All', ...Array.from(set)];
  }

  get filteredLaptops(): Laptop[] {
    const q = this.searchText.trim().toLowerCase();
    return (this.laptop || []).filter(l =>
      (this.brandFilter === 'All' || l.brand === this.brandFilter) &&
      (!q || (l.brand + ' ' + l.model).toLowerCase().includes(q))
    );
  }

  setBrand(brand: string): void {
    this.brandFilter = brand;
    this.p = 1;
  }

  onSearch(value: string): void {
    this.searchText = value;
    this.p = 1;
  }

  ngOnInit(): void {
    this.getProducts();
  }
  private getProducts()
 {
   this.laptopService.getProductList().subscribe((data:any)=>
     {
       this.laptop=data;
     });
 }
 
 laptopDetails(id:number)
 {
   this.router.navigate(['laptopdetails',id]);
 }
 
 showProductDetails(productId: number) {
  this.router.navigate(['/productdetails', productId], { relativeTo: this.route });
}


goToNextPage(pageNumber: number) {
  this.p = pageNumber;
}

}



















/*

  filteredProducts: any[] = [];
  searchTerm: string = '';
laptop: any=[];

  constructor(private servicesService: ServicesService, private router: Router, private route: ActivatedRoute) {}

  ngOnInit() {
    this.products = this.servicesService.getProducts();
    this.filteredProducts = this.products; // Initialize filteredProducts with all products
  }

  showProductDetails(productId: number) {
    this.router.navigate(['/productdetails', productId], { relativeTo: this.route });
  }


  searchProduct(event: Event) {
    const searchTerm = (event.target as HTMLInputElement).value;
    if (searchTerm.trim() !== '') {
      this.filteredProducts = this.products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else {
      this.filteredProducts = [];
      alert("not available")
    }
  }
 
    }
  
  
  


*/
