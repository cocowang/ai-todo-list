import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Tag, TagCreate, TagUpdate, Category, CategoryCreate, CategoryUpdate } from '../types/tag';
import { useAuth } from './AuthContext';

// 标签上下文类型
interface TagContextType {
  // 分类相关
  categories: Category[];
  addCategory: (category: Omit<CategoryCreate, 'userId'>) => void;
  updateCategory: (id: string, updates: CategoryUpdate) => void;
  deleteCategory: (id: string) => void;
  getCategoryById: (id: string) => Category | undefined;
  getAllCategories: () => Category[];
  
  // 标签相关
  tags: Tag[];
  addTag: (tag: Omit<TagCreate, 'userId'>) => void;
  updateTag: (id: string, updates: TagUpdate) => void;
  deleteTag: (id: string) => void;
  getTagById: (id: string) => Tag | undefined;
  searchTags: (query: string) => Tag[];
  filterTagsByCategory: (categoryId: string) => Tag[];
}

// 创建标签上下文
const TagContext = createContext<TagContextType | undefined>(undefined);

// 为不同用户生成唯一的存储键
const getTagsStorageKey = (userId: string): string => {
  return `energy-task-management-tags-${userId}`;
};

const getCategoriesStorageKey = (userId: string): string => {
  return `energy-task-management-categories-${userId}`;
};

// 标签提供者组件
export const TagProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  // 初始化分类状态
  const [categories, setCategories] = useState<Category[]>([]);
  
  // 初始化标签状态
  const [tags, setTags] = useState<Tag[]>([]);
  
  // 当用户变化时，加载对应用户的数据
  useEffect(() => {
    if (user) {
      // 加载分类
      const categoriesKey = getCategoriesStorageKey(user.id);
      const savedCategories = localStorage.getItem(categoriesKey);
      if (savedCategories) {
        try {
          const parsedCategories = JSON.parse(savedCategories);
          setCategories(parsedCategories.map((category: any) => ({
            ...category,
            createdAt: new Date(category.createdAt),
            updatedAt: new Date(category.updatedAt)
          })));
        } catch (error) {
          console.error('Failed to parse categories from localStorage:', error);
          // 初始化默认分类
          const defaultCategories: Category[] = [
            {
              id: `category-1-${user.id}`,
              name: '未分类',
              color: '#8c8c8c',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `category-2-${user.id}`,
              name: '工作',
              color: '#1890ff',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `category-3-${user.id}`,
              name: '个人',
              color: '#52c41a',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `category-4-${user.id}`,
              name: '学习',
              color: '#faad14',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `category-5-${user.id}`,
              name: '健康',
              color: '#f5222d',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `category-6-${user.id}`,
              name: '娱乐',
              color: '#722ed1',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ];
          setCategories(defaultCategories);
          localStorage.setItem(categoriesKey, JSON.stringify(defaultCategories));
        }
      } else {
        // 初始化默认分类
        const defaultCategories: Category[] = [
          {
            id: `category-1-${user.id}`,
            name: '未分类',
            color: '#8c8c8c',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `category-2-${user.id}`,
            name: '工作',
            color: '#1890ff',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `category-3-${user.id}`,
            name: '个人',
            color: '#52c41a',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `category-4-${user.id}`,
            name: '学习',
            color: '#faad14',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `category-5-${user.id}`,
            name: '健康',
            color: '#f5222d',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `category-6-${user.id}`,
            name: '娱乐',
            color: '#722ed1',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ];
        setCategories(defaultCategories);
        localStorage.setItem(getCategoriesStorageKey(user.id), JSON.stringify(defaultCategories));
      }
      
      // 加载标签
      const tagsKey = getTagsStorageKey(user.id);
      const savedTags = localStorage.getItem(tagsKey);
      if (savedTags) {
        try {
          const parsedTags = JSON.parse(savedTags);
          setTags(parsedTags.map((tag: any) => ({
            ...tag,
            createdAt: new Date(tag.createdAt),
            updatedAt: new Date(tag.updatedAt)
          })));
        } catch (error) {
          console.error('Failed to parse tags from localStorage:', error);
          // 初始化默认标签
          const defaultTags: Tag[] = [
            {
              id: `tag-1-${user.id}`,
              name: '工作任务',
              color: '#1890ff',
              categoryId: `category-2-${user.id}`,
              categoryName: '工作',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `tag-2-${user.id}`,
              name: '个人事项',
              color: '#52c41a',
              categoryId: `category-3-${user.id}`,
              categoryName: '个人',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `tag-3-${user.id}`,
              name: '学习计划',
              color: '#faad14',
              categoryId: `category-4-${user.id}`,
              categoryName: '学习',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `tag-4-${user.id}`,
              name: '健身锻炼',
              color: '#f5222d',
              categoryId: `category-5-${user.id}`,
              categoryName: '健康',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: `tag-5-${user.id}`,
              name: '休闲娱乐',
              color: '#722ed1',
              categoryId: `category-6-${user.id}`,
              categoryName: '娱乐',
              userId: user.id,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ];
          setTags(defaultTags);
          localStorage.setItem(tagsKey, JSON.stringify(defaultTags));
        }
      } else {
        // 初始化默认标签
        const defaultTags: Tag[] = [
          {
            id: `tag-1-${user.id}`,
            name: '工作任务',
            color: '#1890ff',
            categoryId: `category-2-${user.id}`,
            categoryName: '工作',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `tag-2-${user.id}`,
            name: '个人事项',
            color: '#52c41a',
            categoryId: `category-3-${user.id}`,
            categoryName: '个人',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `tag-3-${user.id}`,
            name: '学习计划',
            color: '#faad14',
            categoryId: `category-4-${user.id}`,
            categoryName: '学习',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `tag-4-${user.id}`,
            name: '健身锻炼',
            color: '#f5222d',
            categoryId: `category-5-${user.id}`,
            categoryName: '健康',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: `tag-5-${user.id}`,
            name: '休闲娱乐',
            color: '#722ed1',
            categoryId: `category-6-${user.id}`,
            categoryName: '娱乐',
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ];
        setTags(defaultTags);
        localStorage.setItem(getTagsStorageKey(user.id), JSON.stringify(defaultTags));
      }
    } else {
      setCategories([]);
      setTags([]);
    }
  }, [user]);

  // 保存分类到本地存储
  useEffect(() => {
    if (user) {
      const categoriesKey = getCategoriesStorageKey(user.id);
      localStorage.setItem(categoriesKey, JSON.stringify(categories));
    }
  }, [categories, user]);

  // 保存标签到本地存储
  useEffect(() => {
    if (user) {
      const tagsKey = getTagsStorageKey(user.id);
      localStorage.setItem(tagsKey, JSON.stringify(tags));
    }
  }, [tags, user]);

  // 添加分类
  const addCategory = (category: Omit<CategoryCreate, 'userId'>) => {
    if (!user) {
      console.error('Cannot add category without user');
      return;
    }
    
    const newCategory: Category = {
      id: `category-${Date.now()}-${user.id}`,
      name: category.name,
      color: category.color || '#8c8c8c',
      description: category.description,
      userId: user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setCategories([...categories, newCategory]);
  };

  // 更新分类
  const updateCategory = (id: string, updates: CategoryUpdate) => {
    if (!user) {
      console.error('Cannot update category without user');
      return;
    }
    
    setCategories(categories.map(category => {
      if (category.id === id && category.userId === user.id) {
        const updatedCategory = {
          ...category,
          ...updates,
          updatedAt: new Date()
        };
        
        // 更新使用该分类的标签的categoryName
        setTags(tags.map(tag => {
          if (tag.categoryId === id && tag.userId === user.id) {
            return {
              ...tag,
              categoryName: updates.name || tag.categoryName,
              updatedAt: new Date()
            };
          }
          return tag;
        }));
        
        return updatedCategory;
      }
      return category;
    }));
  };

  // 删除分类
  const deleteCategory = (id: string) => {
    if (!user) {
      console.error('Cannot delete category without user');
      return;
    }
    
    // 不能删除未分类
    if (id === `category-1-${user.id}`) return;
    
    // 更新使用该分类的标签为未分类
    setTags(tags.map(tag => {
      if (tag.categoryId === id && tag.userId === user.id) {
        return {
          ...tag,
          categoryId: `category-1-${user.id}`,
          categoryName: '未分类',
          updatedAt: new Date()
        };
      }
      return tag;
    }));
    
    // 删除分类
    setCategories(categories.filter(category => 
      category.id !== id || category.userId !== user.id
    ));
  };

  // 根据ID获取分类
  const getCategoryById = (id: string) => {
    if (!user) {
      return undefined;
    }
    
    return categories.find(category => 
      category.id === id && category.userId === user.id
    );
  };

  // 获取所有分类
  const getAllCategories = () => {
    return categories;
  };

  // 添加标签
  const addTag = (tag: Omit<TagCreate, 'userId'>) => {
    if (!user) {
      console.error('Cannot add tag without user');
      return;
    }
    
    const category = getCategoryById(tag.categoryId || `category-1-${user.id}`);
    const newTag: Tag = {
      id: `tag-${Date.now()}-${user.id}`,
      name: tag.name,
      color: tag.color || '#1890ff',
      icon: tag.icon,
      categoryId: tag.categoryId || `category-1-${user.id}`,
      categoryName: category?.name || '未分类',
      userId: user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setTags([...tags, newTag]);
  };

  // 更新标签
  const updateTag = (id: string, updates: TagUpdate) => {
    if (!user) {
      console.error('Cannot update tag without user');
      return;
    }
    
    setTags(tags.map(tag => {
      if (tag.id === id && tag.userId === user.id) {
        const categoryId = updates.categoryId || tag.categoryId || `category-1-${user.id}`;
        const category = getCategoryById(categoryId);
        return {
          ...tag,
          ...updates,
          categoryId,
          categoryName: category?.name || '未分类',
          updatedAt: new Date()
        };
      }
      return tag;
    }));
  };

  // 删除标签
  const deleteTag = (id: string) => {
    if (!user) {
      console.error('Cannot delete tag without user');
      return;
    }
    
    setTags(tags.filter(tag => 
      tag.id !== id || tag.userId !== user.id
    ));
  };

  // 根据ID获取标签
  const getTagById = (id: string) => {
    if (!user) {
      return undefined;
    }
    
    return tags.find(tag => 
      tag.id === id && tag.userId === user.id
    );
  };

  // 搜索标签
  const searchTags = (query: string) => {
    if (!user) {
      return [];
    }
    
    if (!query.trim()) return tags;
    const lowercaseQuery = query.toLowerCase();
    return tags.filter(tag => 
      tag.userId === user.id && (
        tag.name.toLowerCase().includes(lowercaseQuery) ||
        (tag.categoryName && tag.categoryName.toLowerCase().includes(lowercaseQuery))
      )
    );
  };

  // 根据分类过滤标签
  const filterTagsByCategory = (categoryId: string) => {
    if (!user) {
      return [];
    }
    
    if (!categoryId || categoryId === 'all') return tags;
    return tags.filter(tag => 
      tag.userId === user.id && tag.categoryId === categoryId
    );
  };

  // 提供上下文值
  return (
    <TagContext.Provider value={{
      // 分类相关
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      getCategoryById,
      getAllCategories,
      
      // 标签相关
      tags,
      addTag,
      updateTag,
      deleteTag,
      getTagById,
      searchTags,
      filterTagsByCategory
    }}>
      {children}
    </TagContext.Provider>
  );
};

// 标签钩子
export const useTagContext = () => {
  const context = useContext(TagContext);
  if (context === undefined) {
    throw new Error('useTagContext must be used within a TagProvider');
  }
  return context;
};
