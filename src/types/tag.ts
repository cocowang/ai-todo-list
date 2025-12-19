// 分类模型
export interface Category {
  id: string;
  name: string;
  color?: string;
  description?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// 分类创建类型
export interface CategoryCreate {
  name: string;
  color?: string;
  description?: string;
  userId: string;
}

// 分类更新类型
export interface CategoryUpdate {
  name?: string;
  color?: string;
  description?: string;
}

// 标签模型
export interface Tag {
  id: string;
  name: string;
  color: string;
  icon?: string;
  categoryId?: string;
  categoryName?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// 标签创建类型
export interface TagCreate {
  name: string;
  color?: string;
  icon?: string;
  categoryId?: string;
  userId: string;
}

// 标签更新类型
export interface TagUpdate {
  name?: string;
  color?: string;
  icon?: string;
  categoryId?: string;
}
