'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Message, Steps, Select, Upload } from '@arco-design/web-react';
import { IconUser, IconLock, IconPhone, IconEmail, IconIdcard } from '@arco-design/web-react/icon';
import api from '@/lib/api';

const FormItem = Form.Item;
const Step = Steps.Step;

interface RegisterForm {
  // 第一步：基本信息
  enterprise_name: string;
  tax_number: string;
  legal_person: string;
  
  // 第二步：联系信息
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  address: string;
  
  // 第三步：账号信息
  password: string;
  confirm_password: string;
  
  // 资质文件
  business_license?: string;
}

export default function EnterpriseRegisterPage() {
  const router = useRouter();
  const [form] = Form.useForm<RegisterForm>();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [fileList, setFileList] = useState<any[]>([]);

  const steps = [
    { title: '企业信息', description: '填写企业基本信息' },
    { title: '联系方式', description: '填写联系人信息' },
    { title: '账号设置', description: '设置登录密码' },
  ];

  // 验证第一步
  const validateStep1 = async () => {
    try {
      await form.validate(['enterprise_name', 'tax_number', 'legal_person']);
      return true;
    } catch {
      return false;
    }
  };

  // 验证第二步
  const validateStep2 = async () => {
    try {
      await form.validate(['contact_name', 'contact_phone', 'contact_email', 'address']);
      return true;
    } catch {
      return false;
    }
  };

  // 下一步
  const handleNext = async () => {
    let isValid = false;
    
    if (currentStep === 0) {
      isValid = await validateStep1();
    } else if (currentStep === 1) {
      isValid = await validateStep2();
    }
    
    if (isValid) {
      setCurrentStep(currentStep + 1);
    }
  };

  // 上一步
  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  // 提交注册
  const handleSubmit = async (values: RegisterForm) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register/enterprise', {
        ...values,
        business_license: fileList[0]?.url || '',
      });

      Message.success('注册成功！请登录');
      setTimeout(() => {
        router.push('/enterprise/login');
      }, 1500);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">企业注册</h1>
            <p className="text-gray-600">欢迎加入用工薪酬系统</p>
          </div>

          {/* 步骤条 */}
          <div className="mb-8">
            <Steps current={currentStep} style={{ marginBottom: 20 }}>
              {steps.map((step, index) => (
                <Step key={index} title={step.title} description={step.description} />
              ))}
            </Steps>
          </div>

          <Form
            form={form}
            layout="vertical"
            onSubmit={handleSubmit}
            autoComplete="off"
          >
            {/* 第一步：企业信息 */}
            {currentStep === 0 && (
              <div className="space-y-4">
                <FormItem
                  label="企业名称"
                  field="enterprise_name"
                  rules={[{ required: true, message: '请输入企业名称' }]}
                >
                  <Input
                    prefix={<IconUser />}
                    placeholder="请输入企业全称"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="统一社会信用代码"
                  field="tax_number"
                  rules={[
                    { required: true, message: '请输入统一社会信用代码' },
                    {
                      pattern: /^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/,
                      message: '请输入正确的统一社会信用代码',
                    },
                  ]}
                >
                  <Input
                    prefix={<IconIdcard />}
                    placeholder="18位统一社会信用代码"
                    size="large"
                    maxLength={18}
                  />
                </FormItem>

                <FormItem
                  label="法定代表人"
                  field="legal_person"
                  rules={[{ required: true, message: '请输入法定代表人姓名' }]}
                >
                  <Input
                    prefix={<IconUser />}
                    placeholder="请输入法定代表人姓名"
                    size="large"
                  />
                </FormItem>

                <FormItem label="营业执照" field="business_license">
                  <Upload
                    listType="picture-card"
                    fileList={fileList}
                    onChange={setFileList}
                    limit={1}
                    accept="image/*"
                    tip="仅支持上传图片，大小不超过2MB"
                  />
                </FormItem>
              </div>
            )}

            {/* 第二步：联系信息 */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <FormItem
                  label="联系人姓名"
                  field="contact_name"
                  rules={[{ required: true, message: '请输入联系人姓名' }]}
                >
                  <Input
                    prefix={<IconUser />}
                    placeholder="请输入联系人姓名"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="联系电话"
                  field="contact_phone"
                  rules={[
                    { required: true, message: '请输入联系电话' },
                    {
                      pattern: /^1[3-9]\d{9}$/,
                      message: '请输入正确的手机号',
                    },
                  ]}
                >
                  <Input
                    prefix={<IconPhone />}
                    placeholder="请输入手机号"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="联系邮箱"
                  field="contact_email"
                  rules={[
                    { required: true, message: '请输入联系邮箱' },
                    {
                      type: 'email',
                      message: '请输入正确的邮箱地址',
                    },
                  ]}
                >
                  <Input
                    prefix={<IconEmail />}
                    placeholder="请输入邮箱地址"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="企业地址"
                  field="address"
                  rules={[{ required: true, message: '请输入企业地址' }]}
                >
                  <Input.TextArea
                    placeholder="请输入详细地址"
                    rows={3}
                    maxLength={200}
                    showWordLimit
                  />
                </FormItem>
              </div>
            )}

            {/* 第三步：账号设置 */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <FormItem
                  label="登录密码"
                  field="password"
                  rules={[
                    { required: true, message: '请输入登录密码' },
                    {
                      minLength: 8,
                      message: '密码长度不能少于8位',
                    },
                    {
                      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
                      message: '密码必须包含大小写字母和数字',
                    },
                  ]}
                >
                  <Input.Password
                    prefix={<IconLock />}
                    placeholder="请输入密码（至少8位，包含大小写字母和数字）"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="确认密码"
                  field="confirm_password"
                  rules={[
                    { required: true, message: '请再次输入密码' },
                    {
                      validator: (value, cb) => {
                        if (value && value !== form.getFieldValue('password')) {
                          return cb('两次输入的密码不一致');
                        }
                        cb();
                      },
                    },
                  ]}
                >
                  <Input.Password
                    prefix={<IconLock />}
                    placeholder="请再次输入密码"
                    size="large"
                  />
                </FormItem>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-gray-700">
                  <h4 className="font-semibold mb-2 text-blue-800">温馨提示：</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>请确保填写的信息真实有效</li>
                    <li>注册后需要平台审核，审核通过后方可使用</li>
                    <li>审核时间为1-3个工作日</li>
                    <li>如有问题请联系客服：400-xxx-xxxx</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 按钮组 */}
            <div className="flex justify-between mt-8">
              {currentStep > 0 && (
                <Button size="large" onClick={handlePrev}>
                  上一步
                </Button>
              )}
              
              {currentStep < steps.length - 1 ? (
                <Button type="primary" size="large" onClick={handleNext} className="ml-auto">
                  下一步
                </Button>
              ) : (
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  className="ml-auto"
                >
                  提交注册
                </Button>
              )}
            </div>
          </Form>

          <div className="text-center text-sm text-gray-600 mt-6">
            已有账号？
            <a href="/enterprise/login" className="text-blue-600 hover:text-blue-700 ml-1">
              立即登录
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
