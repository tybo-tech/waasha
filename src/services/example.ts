import { Component, inject } from '@angular/core';
import { CollectionDataService } from './collection.data.service';
import { ICollectionData, CollectionNames } from '../models/ICollection';
interface ExapleData {
  name: string;
  value: string;
}
// This is an example component to demonstrate how to use the CollectionDataService
// Do not create a new service for each collection, use this generic service to perform CRUD operations on any collection by passing the collection name and data type.
@Component({
  selector: 'app-example',
  template: `<p>Example Component</p>`,
})
export class ExampleComponent {
  data: ICollectionData<ExapleData>[] = [];
  private dataService = inject(CollectionDataService<ExapleData>);
  list() {
    this.dataService
      .getDataByCollectionId(CollectionNames.Example)
      .subscribe((data) => {
        this.data = data;
      });
  }

  addExampleData() {
    const newData: ICollectionData<ExapleData> = {
      parent_id: 0,
      id: 0,
      website_id: CollectionNames.WebsiteId,
      collection_id: CollectionNames.Example,
      data: {
        name: 'Example Name',
        value: 'Example Value',
      },
    };
    this.dataService.addData(newData).subscribe(() => {
      this.list();
    });
  }

  updateExampleData(id: number) {
    const updatedData: ICollectionData<ExapleData> = {
      parent_id: 0,
      id: id,
      website_id: CollectionNames.WebsiteId,
      collection_id: CollectionNames.Example,
      data: {
        name: 'Updated Name',
        value: 'Updated Value',
      },
    };
    this.dataService.updateData(updatedData).subscribe(() => {
      this.list();
    });
  }

  deleteExampleData(id: number) {
    this.dataService.deleteData(id).subscribe(() => {
      this.list();
    });
  }

  getExampleDataById(id: number) {
    this.dataService.getDataById(id).subscribe((data) => {
      console.log(data);
    });
  }

  getChildrenData(parentId: number) {
    this.dataService.getChildren(parentId, CollectionNames.ExampleSubCollection).subscribe((data) => {
      console.log(data);
    });
  }
}


// Now we need to create:

/**

1. Create Website component that uses the CollectionDataService to fetch and display website data (pages, sections, blocks) from the database instead of using mock data.
2. Implement CRUD operations for pages, sections, and blocks using the CollectionDataService.
3. Update the editor to use the CollectionDataService for saving changes to the database instead of updating the mock data.
4. Ensure that all data fetching and mutations are done through the CollectionDataService to maintain a single source of truth for data management in the application.

Website -> Pages (ParentId = WebsiteId) -> Sections

Sections -> Embeds Conatiner (maxWidth, padding, etc) and ContentBlocks (type, content)

Call Flow
1. Get a website by id (user friendly slug)
2. Get Children of the website (pages) getChildren('websiteId', CollectionNames.Pages)  // We need all pages for Navigation and to build the tree view in the editor sidebar`
3. Get Children of current page only (sections) getChildren('currentPageId', CollectionNames.Sections)

Saving Updates:
1. When a block is updated in the editor, we save the whole section sing container and content blocks as JSON in the data field of the collection. This way we can easily fetch and render the entire section with all its blocks in one go, and we can also easily update individual blocks by updating the section data.















 */
