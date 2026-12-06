import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MainDestination } from './page-routes';
@Component({selector:'aside[studyverseSidebar]',standalone:true,imports:[CommonModule,RouterLink,RouterLinkActive],templateUrl:'./sidebar.component.html'})
export class SidebarComponent{
 @Input() subjectCount=0;
 @Input() seasonActive=false;
 @Input() activeMain:MainDestination|null=null;
}
