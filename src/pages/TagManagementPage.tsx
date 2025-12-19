import React, { useState } from 'react';
import { Card, Button, Input, Select, Modal, Form, Tag, Space, Popconfirm, ColorPicker, Row, Col, Tabs, Divider } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useTagContext } from '../context/TagContext';
import './TagManagementPage.scss';

const { Option } = Select;
const { TabPane } = Tabs;

const TagManagementPage: React.FC = () => {
  const { 
    // 分类相关
    categories, addCategory, updateCategory, deleteCategory,
    // 标签相关
    addTag, updateTag, deleteTag, searchTags
  } = useTagContext();

  // 标签管理状态
  const [activeTab, setActiveTab] = useState('tags');
  const [isTagModalVisible, setIsTagModalVisible] = useState(false);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [editingTag, setEditingTag] = useState<any>(null);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [tagForm] = Form.useForm();
  const [categoryForm] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // 过滤后的标签
  const filteredTags = searchTags(searchText).filter(tag => {
    return categoryFilter === 'all' || tag.categoryId === categoryFilter;
  });

  // 标签模态框相关
  const showTagModal = (tag: any = null) => {
    setEditingTag(tag);
    if (tag) {
      tagForm.setFieldsValue({
        ...tag
      });
    } else {
      tagForm.resetFields();
    }
    setIsTagModalVisible(true);
  };

  const handleTagCancel = () => {
    setIsTagModalVisible(false);
    setEditingTag(null);
  };

  const handleTagOk = () => {
    tagForm.validateFields().then(values => {
      if (editingTag) {
        updateTag(editingTag.id, values);
      } else {
        addTag(values);
      }
      setIsTagModalVisible(false);
      setEditingTag(null);
    });
  };

  // 分类模态框相关
  const showCategoryModal = (category: any = null) => {
    setEditingCategory(category);
    if (category) {
      categoryForm.setFieldsValue({
        ...category
      });
    } else {
      categoryForm.resetFields();
    }
    setIsCategoryModalVisible(true);
  };

  const handleCategoryCancel = () => {
    setIsCategoryModalVisible(false);
    setEditingCategory(null);
  };

  const handleCategoryOk = () => {
    categoryForm.validateFields().then(values => {
      if (editingCategory) {
        updateCategory(editingCategory.id, values);
      } else {
        addCategory(values);
      }
      setIsCategoryModalVisible(false);
      setEditingCategory(null);
    });
  };

  return (
    <div className="tag-management-page">
      <div className="page-header">
        <h1 className="page-title">标签与分类管理</h1>
        <Space>
          {activeTab === 'tags' && (
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => showTagModal()}
              className="add-btn"
            >
              添加标签
            </Button>
          )}
          {activeTab === 'categories' && (
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => showCategoryModal()}
              className="add-btn"
            >
              添加分类
            </Button>
          )}
        </Space>
      </div>

      {/* 标签页切换 */}
      <Card className="tab-card" bodyStyle={{ padding: '0' }}>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="标签管理" key="tags">
            {/* 标签筛选和搜索 */}
            <div className="filter-section">
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} sm={12} md={16}>
                  <Input
                    placeholder="搜索标签"
                    prefix={<SearchOutlined />}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="search-input"
                  />
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Select
                    placeholder="按分类筛选"
                    value={categoryFilter}
                    onChange={setCategoryFilter}
                    className="filter-select"
                    style={{ width: '100%' }}
                  >
                    <Option value="all">全部分类</Option>
                    {categories.map(category => (
                      <Option key={category.id} value={category.id}>{category.name}</Option>
                    ))}
                  </Select>
                </Col>
              </Row>
            </div>

            <Divider />

            {/* 标签列表 */}
            <Row gutter={[16, 16]}>
              {filteredTags.map(tag => (
                <Col xs={24} sm={12} md={8} lg={6} key={tag.id}>
                  <Card className="tag-card" style={{ borderLeft: `4px solid ${tag.color}` }}>
                    <div className="tag-content">
                      <div className="tag-header">
                        <h3 className="tag-name">{tag.name}</h3>
                        {tag.icon && <span className="tag-icon">{tag.icon}</span>}
                      </div>
                      <div className="tag-info">
                        {tag.categoryName && (
                          <Tag color="default" className="category-tag">{tag.categoryName}</Tag>
                        )}
                      </div>
                      <div className="tag-actions">
                        <Space>
                          <Button 
                            type="primary" 
                            size="small" 
                            icon={<EditOutlined />}
                            onClick={() => showTagModal(tag)}
                          >
                            编辑
                          </Button>
                          <Popconfirm
                            title="确定要删除这个标签吗？"
                            onConfirm={() => deleteTag(tag.id)}
                            okText="确定"
                            cancelText="取消"
                          >
                            <Button 
                              danger 
                              size="small" 
                              icon={<DeleteOutlined />}
                            >
                              删除
                            </Button>
                          </Popconfirm>
                        </Space>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
            {filteredTags.length === 0 && (
              <div className="empty-state">
                <p>暂无标签</p>
              </div>
            )}
          </TabPane>
          
          <TabPane tab="分类管理" key="categories">
            {/* 分类列表 */}
            <Row gutter={[16, 16]}>
              {categories.map(category => (
                <Col xs={24} sm={12} md={8} lg={6} key={category.id}>
                  <Card 
                    className="category-card" 
                    style={{ 
                      borderLeft: `4px solid ${category.color || '#8c8c8c'}`,
                      backgroundColor: category.color ? `${category.color}15` : '#f5f5f5' 
                    }}
                  >
                    <div className="category-content">
                      <div className="category-header">
                        <h3 className="category-name">{category.name}</h3>
                      </div>
                      {category.description && (
                        <p className="category-description">{category.description}</p>
                      )}
                      <div className="category-actions">
                        <Space>
                          <Button 
                            type="primary" 
                            size="small" 
                            icon={<EditOutlined />}
                            onClick={() => showCategoryModal(category)}
                          >
                            编辑
                          </Button>
                          <Popconfirm
                            title="确定要删除这个分类吗？"
                            onConfirm={() => deleteCategory(category.id)}
                            okText="确定"
                            cancelText="取消"
                            disabled={category.id === 'category-1'} // 禁止删除未分类
                          >
                            <Button 
                              danger 
                              size="small" 
                              icon={<DeleteOutlined />}
                              disabled={category.id === 'category-1'}
                            >
                              删除
                            </Button>
                          </Popconfirm>
                        </Space>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
            {categories.length === 0 && (
              <div className="empty-state">
                <p>暂无分类</p>
              </div>
            )}
          </TabPane>
        </Tabs>
      </Card>

      {/* 添加/编辑标签模态框 */}
      <Modal
        title={editingTag ? "编辑标签" : "添加标签"}
        open={isTagModalVisible}
        onCancel={handleTagCancel}
        footer={null}
        className="tag-modal"
      >
        <Form
          form={tagForm}
          layout="vertical"
          initialValues={{
            categoryId: 'category-1',
            color: '#1890ff'
          }}
        >
          <Form.Item
            name="name"
            label="标签名称"
            rules={[{ required: true, message: '请输入标签名称' }]}
          >
            <Input placeholder="请输入标签名称" />
          </Form.Item>

          <Form.Item
            name="color"
            label="标签颜色"
          >
            <ColorPicker />
          </Form.Item>

          <Form.Item
            name="icon"
            label="标签图标"
          >
            <Input placeholder="请输入图标代码（可选）" />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label="标签分类"
          >
            <Select>
              {categories.map(category => (
                <Option key={category.id} value={category.id}>{category.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item className="form-actions">
            <Space>
              <Button onClick={handleTagCancel}>取消</Button>
              <Button type="primary" onClick={handleTagOk}>
                {editingTag ? "保存修改" : "添加标签"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 添加/编辑分类模态框 */}
      <Modal
        title={editingCategory ? "编辑分类" : "添加分类"}
        open={isCategoryModalVisible}
        onCancel={handleCategoryCancel}
        footer={null}
        className="category-modal"
      >
        <Form
          form={categoryForm}
          layout="vertical"
          initialValues={{
            color: '#8c8c8c'
          }}
        >
          <Form.Item
            name="name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="请输入分类名称" />
          </Form.Item>

          <Form.Item
            name="color"
            label="分类颜色"
          >
            <ColorPicker />
          </Form.Item>

          <Form.Item
            name="description"
            label="分类描述"
          >
            <Input.TextArea placeholder="请输入分类描述（可选）" rows={3} />
          </Form.Item>

          <Form.Item className="form-actions">
            <Space>
              <Button onClick={handleCategoryCancel}>取消</Button>
              <Button type="primary" onClick={handleCategoryOk}>
                {editingCategory ? "保存修改" : "添加分类"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TagManagementPage;