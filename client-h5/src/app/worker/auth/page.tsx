'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Message, Upload, Radio, Steps } from '@arco-design/web-react';
import { IconUser, IconIdcard, IconCamera } from '@arco-design/web-react/icon';
import { post } from '@/lib/api';

const FormItem = Form.Item;
const Step = Steps.Step;

interface AuthForm {
  real_name: string;
  id_card: string;
  id_card_front: string;
  id_card_back: string;
  face_photo: string;
  bank_card: string;
  bank_name: string;
  emergency_contact: string;
  emergency_phone: string;
}

export default function WorkerAuthPage() {
  const router = useRouter();
  const [form] = Form.useForm<AuthForm>();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [idCardFront, setIdCardFront] = useState<any[]>([]);
  const [idCardBack, setIdCardBack] = useState<any[]>([]);
  const [facePhoto, setFacePhoto] = useState<any[]>([]);

  const steps = [
    { title: '身份信息', description: '验证您的身份' },
    { title: '银行信息', description: '绑定收款账户' },
    { title: '紧急联系人', description: '填写紧急联系方式' },
  ];

  // OCR识别身份证
  const handleOCR = async (file: File, type: 'front' | 'back') => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('type', type);

      const response = await post('/worker/ocr/idcard', formData);
      
      if (type === 'front' && response.data) {
        form.setFieldsValue({
          real_name: response.data.name,
          id_card: response.data.id_card,
        });
        Message.success('身份证信息识别成功');
      }
    } catch (error) {
      Message.warning('自动识别失败，请手动填写');
    }
  };

  // 验证第一步
  const validateStep1 = async () => {
    try {
      await form.validate(['real_name', 'id_card']);
      
      if (idCardFront.length === 0 || idCardBack.length === 0) {
        Message.warning('请上传身份证正反面照片');
        return false;
      }
      
      if (facePhoto.length === 0) {
        Message.warning('请上传手持身份证照片');
        return false;
      }
      
      return true;
    } catch {
      return false;
    }
  };

  // 验证第二步
  const validateStep2 = async () => {
    try {
      await form.validate(['bank_card', 'bank_name']);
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

  // 提交认证
  const handleSubmit = async (values: AuthForm) => {
    setLoading(true);
    try {
      const response = await post('/worker/auth', {
        ...values,
        id_card_front: idCardFront[0]?.url || '',
        id_card_back: idCardBack[0]?.url || '',
        face_photo: facePhoto[0]?.url || '',
      });

      Message.success('提交成功！等待审核');
      setTimeout(() => {
        router.push('/worker/demands');
      }, 1500);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '提交失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">实名认证</h1>
            <p className="text-gray-600">完成认证后即可开始接单</p>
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
            {/* 第一步：身份信息 */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <FormItem
                  label="真实姓名"
                  field="real_name"
                  rules={[
                    { required: true, message: '请输入真实姓名' },
                    {
                      pattern: /^[\u4e00-\u9fa5]{2,10}$/,
                      message: '请输入2-10位中文姓名',
                    },
                  ]}
                >
                  <Input
                    prefix={<IconUser />}
                    placeholder="请输入真实姓名"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="身份证号"
                  field="id_card"
                  rules={[
                    { required: true, message: '请输入身份证号' },
                    {
                      pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
                      message: '请输入正确的身份证号',
                    },
                  ]}
                >
                  <Input
                    prefix={<IconIdcard />}
                    placeholder="请输入18位身份证号"
                    size="large"
                    maxLength={18}
                  />
                </FormItem>

                <FormItem label="身份证正面照" required>
                  <Upload
                    listType="picture-card"
                    fileList={idCardFront}
                    onChange={(files) => {
                      setIdCardFront(files);
                      if (files.length > 0 && files[0].originFile) {
                        handleOCR(files[0].originFile, 'front');
                      }
                    }}
                    limit={1}
                    accept="image/*"
                    tip="请上传身份证正面照片，支持自动识别"
                  />
                  <div className="text-sm text-gray-500 mt-2">
                    <IconCamera /> 拍摄提示：请确保照片清晰，四角完整，光线充足
                  </div>
                </FormItem>

                <FormItem label="身份证反面照" required>
                  <Upload
                    listType="picture-card"
                    fileList={idCardBack}
                    onChange={(files) => {
                      setIdCardBack(files);
                      if (files.length > 0 && files[0].originFile) {
                        handleOCR(files[0].originFile, 'back');
                      }
                    }}
                    limit={1}
                    accept="image/*"
                    tip="请上传身份证反面照片"
                  />
                </FormItem>

                <FormItem label="手持身份证照片" required>
                  <Upload
                    listType="picture-card"
                    fileList={facePhoto}
                    onChange={setFacePhoto}
                    limit={1}
                    accept="image/*"
                    tip="请手持身份证拍摄正面照"
                  />
                  <div className="text-sm text-gray-500 mt-2">
                    请手持身份证正面，确保人脸和身份证信息清晰可见
                  </div>
                </FormItem>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm">
                  <h4 className="font-semibold text-yellow-800 mb-2">📋 认证说明：</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>请使用本人真实身份证进行认证</li>
                    <li>照片需清晰完整，不得PS或遮挡</li>
                    <li>认证信息仅用于平台审核，严格保密</li>
                    <li>认证审核时间为1-2个工作日</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 第二步：银行信息 */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <FormItem
                  label="银行卡号"
                  field="bank_card"
                  rules={[
                    { required: true, message: '请输入银行卡号' },
                    {
                      pattern: /^\d{16,19}$/,
                      message: '请输入正确的银行卡号',
                    },
                  ]}
                >
                  <Input
                    placeholder="请输入银行卡号"
                    size="large"
                    maxLength={19}
                  />
                </FormItem>

                <FormItem
                  label="开户银行"
                  field="bank_name"
                  rules={[{ required: true, message: '请输入开户银行' }]}
                >
                  <Input
                    placeholder="例如：中国工商银行"
                    size="large"
                  />
                </FormItem>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                  <h4 className="font-semibold text-blue-800 mb-2">💳 收款说明：</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>银行卡必须为本人实名认证</li>
                    <li>建议使用储蓄卡，不建议使用信用卡</li>
                    <li>收款账户信息可在个人中心修改</li>
                    <li>薪酬将在订单完成后3个工作日内到账</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 第三步：紧急联系人 */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <FormItem
                  label="紧急联系人"
                  field="emergency_contact"
                  rules={[
                    { required: true, message: '请输入紧急联系人姓名' },
                  ]}
                >
                  <Input
                    prefix={<IconUser />}
                    placeholder="请输入紧急联系人姓名"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="联系电话"
                  field="emergency_phone"
                  rules={[
                    { required: true, message: '请输入联系电话' },
                    {
                      pattern: /^1[3-9]\d{9}$/,
                      message: '请输入正确的手机号',
                    },
                  ]}
                >
                  <Input
                    prefix={<IconIdcard />}
                    placeholder="请输入紧急联系人手机号"
                    size="large"
                  />
                </FormItem>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm">
                  <h4 className="font-semibold text-green-800 mb-2">👨‍👩‍👧 联系人说明：</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>请填写家人或亲密朋友的联系方式</li>
                    <li>紧急联系人信息仅在紧急情况下使用</li>
                    <li>平台承诺严格保护您的隐私</li>
                  </ul>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg p-6 mt-6">
                  <h3 className="text-xl font-bold mb-3">🎉 即将完成认证！</h3>
                  <p className="text-sm opacity-90">
                    提交后我们会在1-2个工作日内完成审核，审核通过后您将收到短信通知，届时即可开始接单赚钱！
                  </p>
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
                  提交认证
                </Button>
              )}
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
