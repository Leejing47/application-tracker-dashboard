import { mockApi } from '../../api/mockApi';
import type { Application, ApplicationInput } from '../../domain/application';
import { ApplicationForm } from './ApplicationForm';
import './applications.css';

export interface CreateApplicationPageProps {
  applications: Application[];
  onCreated: (application: Application) => Promise<void>;
  onCancel: () => void;
}

export function CreateApplicationPage({
  applications,
  onCreated,
  onCancel,
}: CreateApplicationPageProps) {
  const handleSubmit = async (input: ApplicationInput) => {
    const created = await mockApi.createApplication(input);
    await onCreated(created);
  };

  return (
    <section className="setup-card" aria-labelledby="create-application-title">
      <div className="application-panel">
        <p className="eyebrow">岗位详情</p>
        <h2 id="create-application-title">新增投递记录</h2>
        <p className="application-detail__subtitle">
          填写公司与岗位信息，保存后可在看板与详情中继续跟进。
        </p>
        <ApplicationForm
          mode="create"
          existing={applications}
          onSubmit={handleSubmit}
          onCancel={onCancel}
        />
      </div>
    </section>
  );
}
