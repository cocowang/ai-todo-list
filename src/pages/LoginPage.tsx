import React, { useState } from 'react';
import { Form, Input, Button, message, Typography } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import LoginHeader from '../components/LoginHeader';
import './LoginPage.scss';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const { login, register } = useAuth();

  // 表单验证规则
  const loginRules = {
    username: [
      { required: true, message: '请输入用户名', trigger: 'blur' },
      { pattern: /^[a-zA-Z]{1,10}$/, message: '用户名必须是英文，最多10个字符', trigger: 'blur' },
      { validator: validateSqlInjection, message: '用户名包含非法字符', trigger: 'blur' }
    ],
    password: [
      { required: true, message: '请输入密码', trigger: 'blur' },
      { len: 8, message: '密码必须为8位固定长度', trigger: 'blur' },
      { validator: validateSqlInjection, message: '密码包含非法字符', trigger: 'blur' }
    ]
  };

  const registerRules = {
    username: [
      { required: true, message: '请输入用户名', trigger: 'blur' },
      { pattern: /^[a-zA-Z]{1,10}$/, message: '用户名必须是英文，最多10个字符', trigger: 'blur' },
      { validator: validateSqlInjection, message: '用户名包含非法字符', trigger: 'blur' }
    ],
    password: [
      { required: true, message: '请输入密码', trigger: 'blur' },
      { len: 8, message: '密码必须为8位固定长度', trigger: 'blur' },
      { validator: validateSqlInjection, message: '密码包含非法字符', trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: '请确认密码', trigger: 'blur' },
      { validator: validateConfirmPassword, message: '两次输入密码不一致', trigger: 'blur' }
    ]
  };

  // 验证两次密码是否一致
  function validateConfirmPassword(_rule: any, value: string) {
    if (value && value !== form.getFieldValue('password')) {
      return Promise.reject(new Error('两次输入密码不一致'));
    }
    return Promise.resolve();
  }

  // 防SQL注入验证
  function validateSqlInjection(_rule: any, value: string) {
    const sqlInjectionPattern = /('|"|\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE|EXEC|UNION|OR|AND|NOT|FROM|WHERE|JOIN|GROUP|ORDER|HAVING|LIMIT|OFFSET|IN|LIKE|IS|NULL|BETWEEN|CASE|WHEN|THEN|ELSE|END|CAST|CONVERT|COALESCE|ISNULL|NULLIF|IF|ELSEIF|ELSE|END|LOOP|WHILE|FOR|FOREACH|INTO|OUTPUT|FETCH|DECLARE|SET|EXECUTE|EXEC|CALL|PROCEDURE|FUNCTION|VIEW|INDEX|TRIGGER|CONSTRAINT|PRIMARY|FOREIGN|UNIQUE|CHECK|DEFAULT|AUTO_INCREMENT|IDENTITY|SEQUENCE|SYNONYM|GRANT|REVOKE|DENY|COMMIT|ROLLBACK|SAVEPOINT|LOCK|UNLOCK|BEGIN|END|TRANSACTION|SESSION|GLOBAL|LOCAL|TEMPORARY|TEMP|TABLE|DATABASE|SCHEMA|CATALOG|INDEXES|COLUMNS|KEYS|REFERENCES|DESCRIBE|EXPLAIN|SHOW|USE|CREATE|DROP|ALTER|TRUNCATE|RENAME|BACKUP|RESTORE|LOAD|EXPORT|IMPORT|DUMP|ENCRYPT|DECRYPT|HASH|MD5|SHA1|SHA256|SHA512|PASSWORD|ENCODE|DECODE|BASE64|URL_ENCODE|URL_DECODE|HTML_ENCODE|HTML_DECODE|XML_ENCODE|XML_DECODE|JSON_ENCODE|JSON_DECODE|PARSE|FORMAT|CONCAT|SUBSTRING|SUBSTR|LEFT|RIGHT|UPPER|LOWER|LTRIM|RTRIM|TRIM|REPLACE|REVERSE|LEN|LENGTH|CHAR_LENGTH|CHARACTER_LENGTH|POSITION|LOCATE|INSTR|FIND_IN_SET|FIELD|MAKE_SET|CAST|CONVERT|COALESCE|ISNULL|NULLIF|IF|ELSEIF|ELSE|END|CASE|WHEN|THEN|ELSE|END|IFNULL|NVL|DECODE|GREATEST|LEAST|ABS|CEIL|CEILING|FLOOR|ROUND|TRUNCATE|MOD|DIV|SIGN|POW|POWER|SQRT|EXP|LOG|LOG10|LOG2|LN|SIN|COS|TAN|ASIN|ACOS|ATAN|ATAN2|COT|SEC|CSC|SINH|COSH|TANH|ASINH|ACOSH|ATANH|DEGREES|RADIANS|PI|E|RAND|RANDOM|UUID|GUID|NOW|CURRENT_DATE|CURRENT_TIME|CURRENT_TIMESTAMP|DATE|TIME|TIMESTAMP|YEAR|MONTH|DAY|HOUR|MINUTE|SECOND|MICROSECOND|DATE_FORMAT|TIME_FORMAT|STR_TO_DATE|DATE_ADD|DATE_SUB|DATE_DIFF|TIMESTAMPDIFF|TIMESTAMPADD|DATEDIFF|ADDDATE|SUBDATE|LAST_DAY|DATE_PART|EXTRACT|TO_CHAR|TO_DATE|TO_NUMBER|TO_TIMESTAMP|TO_VARCHAR|TO_BINARY|TO_JSON|TO_XML|JSON_VALUE|JSON_QUERY|JSON_TABLE|JSON_OBJECT|JSON_ARRAY|JSON_EXISTS|XML_QUERY|XML_TABLE|XMLCAST|XMLCONCAT|XMLCOMMENT|XMLDOCUMENT|XMLPARSE|XMLSERIALIZE|XMLROOT|XMLAGG|XMLFOREST|XMLNAMESPACES|XMLPI|XMLTEXT|XMLCDATA|XMLATTRIBUTES|XMLTYPE|JSON_TYPE|JSON_VALID|JSON_LENGTH|JSON_KEYS|JSON_PRETTY|JSON_STORAGE_SIZE|JSON_DEPTH|JSON_CONTAINS|JSON_CONTAINS_PATH|JSON_EXTRACT|JSON_INSERT|JSON_REMOVE|JSON_REPLACE|JSON_SET|JSON_MERGE|JSON_MERGE_PRESERVE|JSON_MERGE_PATCH|JSON_UNQUOTE|JSON_QUOTE|JSON_ARRAY_APPEND|JSON_ARRAY_INSERT|JSON_OBJECT_AGG|JSON_ARRAY_AGG|JSON_TABLE|JSON_VALUE|JSON_QUERY|JSON_PATH_EXISTS|JSON_PATH_QUERY|JSON_PATH_QUERY_ARRAY|JSON_PATH_QUERY_FIRST|JSON_PATH_TRANSFORM|JSON_PATH_TRANSFORM_ARRAY|JSON_PATH_TRANSFORM_FIRST|JSON_PATH_LITERAL|JSON_PATH_VARIABLE|JSON_PATH_MEMBER|JSON_PATH_ARRAY_ELEMENT|JSON_PATH_WILDCARD|JSON_PATH_DESCENDANT|JSON_PATH_ROOT|JSON_PATH_RECURSIVE_DESCENDANT|JSON_PATH_FILTER|JSON_PATH_SCRIPT|JSON_PATH_FUNCTION|JSON_PATH_OPERATOR|JSON_PATH_COMPARISON|JSON_PATH_LOGICAL|JSON_PATH_ARITHMETIC|JSON_PATH_BITWISE|JSON_PATH_STRING|JSON_PATH_NUMBER|JSON_PATH_BOOLEAN|JSON_PATH_NULL|JSON_PATH_UNDEFINED|JSON_PATH_ANY|JSON_PATH_ARRAY|JSON_PATH_OBJECT|JSON_PATH_SCALAR|JSON_PATH_NODE|JSON_PATH_ROOT_NODE|JSON_PATH_MEMBER_NODE|JSON_PATH_ARRAY_ELEMENT_NODE|JSON_PATH_WILDCARD_NODE|JSON_PATH_DESCENDANT_NODE|JSON_PATH_RECURSIVE_DESCENDANT_NODE|JSON_PATH_FILTER_NODE|JSON_PATH_SCRIPT_NODE|JSON_PATH_FUNCTION_NODE|JSON_PATH_OPERATOR_NODE|JSON_PATH_COMPARISON_NODE|JSON_PATH_LOGICAL_NODE|JSON_PATH_ARITHMETIC_NODE|JSON_PATH_BITWISE_NODE|JSON_PATH_STRING_NODE|JSON_PATH_NUMBER_NODE|JSON_PATH_BOOLEAN_NODE|JSON_PATH_NULL_NODE|JSON_PATH_UNDEFINED_NODE|JSON_PATH_ANY_NODE|JSON_PATH_ARRAY_NODE|JSON_PATH_OBJECT_NODE|JSON_PATH_SCALAR_NODE|JSON_PATH_NODE_TYPE|JSON_PATH_NODE_VALUE|JSON_PATH_NODE_NAME|JSON_PATH_NODE_INDEX|JSON_PATH_NODE_PATH|JSON_PATH_NODE_PARENT|JSON_PATH_NODE_CHILDREN|JSON_PATH_NODE_SIBLINGS|JSON_PATH_NODE_ANCESTORS|JSON_PATH_NODE_DESCENDANTS|JSON_PATH_NODE_ROOT|JSON_PATH_NODE_DOCUMENT|JSON_PATH_NODE_ERROR|JSON_PATH_PARSE_ERROR|JSON_PATH_EVALUATION_ERROR|JSON_PATH_TYPE_ERROR|JSON_PATH_SYNTAX_ERROR|JSON_PATH_SEMANTIC_ERROR|JSON_PATH_RUNTIME_ERROR|JSON_PATH_MEMORY_ERROR|JSON_PATH_TIMEOUT_ERROR)\b)/i;
    if (sqlInjectionPattern.test(value)) {
      return Promise.reject(new Error('输入包含非法字符'));
    }
    return Promise.resolve();
  };

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      if (isLogin) {
        // 登录逻辑
        await login(values.username, values.password);
        message.success('登录成功');
      } else {
        // 注册逻辑
        await register(values.username, values.password);
        message.success('注册成功');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 切换表单
  const toggleForm = () => {
    setIsLogin(!isLogin);
    form.resetFields();
  };

  return (
    <div className="login-container">
      <LoginHeader />
      <div className="login-form-wrapper">
        <Title level={2} className="login-title">
          {isLogin ? '登录' : '注册'}
        </Title>
        
        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
          className="login-form"
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={isLogin ? loginRules.username : registerRules.username}
            className="form-item"
          >
            <Input
              prefix={<UserOutlined className="site-form-item-icon" />}
              placeholder="请输入用户名"
              maxLength={10}
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={isLogin ? loginRules.password : registerRules.password}
            className="form-item"
          >
            <Input.Password
              prefix={<LockOutlined className="site-form-item-icon" />}
              placeholder="请输入密码"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
            />
          </Form.Item>

          {!isLogin && (
            <Form.Item
              name="confirmPassword"
              label="确认密码"
              rules={registerRules.confirmPassword}
              className="form-item"
            >
              <Input.Password
                prefix={<LockOutlined className="site-form-item-icon" />}
                placeholder="请再次输入密码"
                autoComplete="new-password"
              />
            </Form.Item>
          )}

          {isLogin && (
            <div className="forgot-password">
              <Text type="secondary">
                <a href="#">忘记密码?</a>
              </Text>
            </div>
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              className="login-form-button"
              loading={loading}
              block
              size="large"
            >
              {isLogin ? '登录' : '注册'}
            </Button>
          </Form.Item>
        </Form>

        <div className="form-toggle">
          <Text type="secondary">
            {isLogin ? '还没有账号？' : '已有账号？'}
            <a onClick={toggleForm}>
              {isLogin ? '立即注册' : '立即登录'}
            </a>
          </Text>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;