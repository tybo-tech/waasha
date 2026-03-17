import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CollectionNames, ICollectionData, ICollectionFindParams } from '../models/ICollection';
import { Constants } from '../Constants';

@Injectable({
  providedIn: 'root',
})
export class CollectionDataService<T = any, J = any> {
  private apiUrl = `${Constants.ApiBase}/collection-data`;

  constructor(private http: HttpClient) {}

  // ─── Unified list — supports all promoted column filters ─────────────────
  list<R = T>(
    collectionId: string,
    options: {
      parentId?: number;
      childrenCollection?: string;
      sortBy?: string;
      sortOrder?: 'ASC' | 'DESC';
      userRefId?: number;
      ownerUserId?: number;
      entityRefId?: number;
      statusId?: number;
      limit?: number;
      offset?: number;
      isFeatured?: boolean;
    } = {}
  ): Observable<ICollectionData<R>[]> {
    const p = new URLSearchParams();
    p.set('collectionId', collectionId);
    p.set('websiteId', CollectionNames.WebsiteId);
    if (options.parentId       != null) p.set('parent_id',       String(options.parentId));
    if (options.childrenCollection)     p.set('childrenCollection', options.childrenCollection);
    if (options.sortBy)                 p.set('sortBy',             options.sortBy);
    if (options.sortOrder)              p.set('sortOrder',          options.sortOrder);
    if (options.userRefId      != null) p.set('user_ref_id',       String(options.userRefId));
    if (options.ownerUserId    != null) p.set('owner_user_id',     String(options.ownerUserId));
    if (options.entityRefId    != null) p.set('entity_ref_id',     String(options.entityRefId));
    if (options.statusId       != null) p.set('status_id',         String(options.statusId));
    if (options.limit          != null) p.set('limit',             String(options.limit));
    if (options.offset         != null) p.set('offset',            String(options.offset));
    if (options.isFeatured     != null) p.set('is_featured',       options.isFeatured ? '1' : '0');
    return this.http.get<ICollectionData<R>[]>(`${this.apiUrl}/list.php?${p}`);
  }

  // Get all data entries for a specific collection
  /// @param collectionId The ID of the collection to retrieve data from
  /// @param childrenCollection Whether to include children collections example collectionId=variations&childrenCollection=variations_options
  /// @returns An observable of ICollectionData array
  getDataByCollectionId(
    collectionId: string,
    childrenCollection = ''
  ): Observable<ICollectionData<T, J>[]> {
    return this.list(collectionId, { childrenCollection: childrenCollection || undefined });
  }

  getChildren(
    parentId: number,
    collectionId: string = ''
  ): Observable<ICollectionData<T, J>[]> {
    return this.list(collectionId, { parentId });
  }
  getWithChildren(parentId: number) {
    const url = `${this.apiUrl}/get-with-children.php?parentId=${parentId}`;
    return this.http.get<ICollectionData<T, J>>(url);
  }

  getUserCollections(
    collectionId: CollectionNames,
    websiteId: string = CollectionNames.WebsiteId,
    limit: number = 1000,
    offset: number = 0,
    sortBy: string = 'id',
    sortOrder: 'ASC' | 'DESC' = 'DESC'
  ) {
    const base = `${Constants.ApiBase}/user-collection-data/list.php`;
    let url = `${base}?collectionId`;
    url += `=${collectionId}&websiteId=${websiteId}`;
    url += `&limit=${limit}&offset=${offset}`;
    url += `&sortBy=${sortBy}&sortOrder=${sortOrder}`;
    return this.http.get<ICollectionData<T, J>[]>(url);
  }

  //find-parents-that-have-children.php
  findParentsThatHaveChildren(
    collectionId: string
  ): Observable<ICollectionData<T, J>[]> {
    const url = `${this.apiUrl}/find-parents-that-have-children.php?collectionId=${collectionId}&websiteId=${CollectionNames.WebsiteId}`;
    return this.http.get<ICollectionData<T, J>[]>(url);
  }

  // Get a data entry by ID
  getDataById(id: number | string): Observable<ICollectionData<T, J>> {
    const url = `${this.apiUrl}/get.php?id=${id}`;
    return this.http.get<ICollectionData<T, J>>(url);
  }

  // Get a data entry by slug
  getDataBySlug(slug: string): Observable<ICollectionData<T, J>> {
    return this.getDataById(slug);
  }

  // Get all data entries for a specific collection with pagination
  categoryTree<T, J>(): Observable<ICollectionData<T, J>[]> {
    const url = `${this.apiUrl}/category-tree.php`;
    return this.http.get<ICollectionData<T, J>[]>(url);
  }

  // Advanced filter/sort/paginate search against any collection
  find<R = T>(params: ICollectionFindParams): Observable<ICollectionData<R>[]> {
    return this.http.post<ICollectionData<R>[]>(`${this.apiUrl}/find.php`, params);
  }

  // Save (create or update) — preferred over addData / updateData
  save(data: ICollectionData<T, J>): Observable<ICollectionData<T, J>> {
    return this.http.post<ICollectionData<T, J>>(`${this.apiUrl}/save.php`, data);
  }

  saveRange(items: ICollectionData<T, J>[]): Observable<ICollectionData<T, J>[]> {
    return this.http.post<ICollectionData<T, J>[]>(`${this.apiUrl}/save-range.php`, items);
  }

  // Add a new data entry
  addData(data: ICollectionData<T, J>): Observable<ICollectionData<T, J>> {
    return this.save(data);
  }

  // Update a data entry
  updateData(data: ICollectionData<T, J>): Observable<ICollectionData<T, J>> {
    return this.save(data);
  }

  // Delete a data entry by ID
  deleteData(id: number): Observable<any> {
    const url = `${this.apiUrl}/delete.php?id=${id}`;
    return this.http.delete(url);
  }

  // Delete all data entries for a specific collection
  deleteDataByCollectionId(collectionId: number): Observable<any> {
    const url = `${this.apiUrl}/delete.php?collection_id=${collectionId}`;
    return this.http.delete(url);
  }
}
