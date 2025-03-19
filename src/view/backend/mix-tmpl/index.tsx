import React, { useEffect, useRef } from "react";
import styles from "./style.module.less";
import { useState } from "react";
import { useMount } from "ahooks";
import { Button, Form, Input, Select, Table, Space } from "antd";
import { MARK_STATUS_LIST } from "./config";
import { fetchList } from "./api";
import { AnyObject } from "antd/lib/_util/type";
import CVideo from "src/components/c-video";
import MixTmplContentModal from "./components/mix-tmpl-content-modal";
import type { TableColumnsType } from "antd";

const Tasks: React.FC = () => {
  const [rowId, setRowId] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [tableData, setTableData] = useState<Record<string, any>[][]>([]);
  const [pagination, setPagination] = useState<AnyObject>({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const [tableHeight, setTableHeight] = useState(0);

  const tableWrapperRef = useRef<HTMLDivElement>(null);

  useMount(async () => {
    handleSearch();
  });

  const calculateTableHeight = () => {
    const tableWrapperHeight = tableWrapperRef.current?.offsetHeight || 0;
    setTableHeight(tableWrapperHeight - 130);
  };

  useEffect(() => {
    calculateTableHeight();

    window.addEventListener("resize", calculateTableHeight);

    return () => {
      window.removeEventListener("resize", calculateTableHeight);
    };
  }, []);

  const [form] = Form.useForm();

  const handleSearch = async (page = pagination.current) => {
    setLoading(true);
    const values = form.getFieldsValue();
    const res = await fetchList({
      ...values,
      page: page,
      size: pagination.pageSize,
    });
    const { rows, total } = res;
    setTableData(rows);
    setPagination({ ...pagination, current: page, total });
    setLoading(false);
  };

  const handleReset = () => {
    form.resetFields();
    handleSearch(1);
  };

  const FormItem = Form.Item;

  const handleEdit = ({ id }: AnyObject) => {
    setModalOpen(true);
    setRowId(id);
  };

  const columns: TableColumnsType<AnyObject> = [
    {
      title: "模板ID",
      key: "id",
      dataIndex: "id",
      width: 150,
    },
    {
      title: "模板名称",
      key: "templateName",
      dataIndex: "templateName",
    },
    {
      title: "系统视频",
      key: "referenceVideoUrl",
      dataIndex: "referenceVideoUrl",
      width: 300,
      render: src => {
        return <CVideo src={src} height={200} />;
      },
    },
    {
      title: "标注状态",
      key: "labelStatus",
      dataIndex: "labelStatus",
      width: 200,
      render: (_, row) => {
        return MARK_STATUS_LIST.find(item => item.value === row.templateExt?.labelStatus)?.label;
      },
    },
    {
      title: "操作",
      key: "action",
      fixed: "right",
      width: 170,
      render: (_, row) => (
        <Button type="primary" onClick={() => handleEdit(row)}>
          编辑
        </Button>
      ),
    },
  ];

  const handlePageChange = (page: number) => {
    setPagination({ ...pagination, current: page });
    handleSearch(page);
  };

  const handleModalOk = () => {
    handleSearch();
  };

  const handleModalCancel = () => {
    setModalOpen(false);
  };

  return (
    <div className={styles.content_layout}>
      <div className={styles.form_wrapper}>
        <Form layout={"inline"} form={form}>
          <FormItem label="模板名称" name="templateName">
            <Input placeholder="请输入" />
          </FormItem>
          <FormItem label="模板ID" name="id">
            <Input placeholder="请输入" />
          </FormItem>
          <FormItem label="标注状态" name="labelStatus">
            <Select showSearch options={MARK_STATUS_LIST} style={{ width: 168 }} placeholder="请选择"></Select>
          </FormItem>
        </Form>
        <div>
          <Space>
            <Button type="primary" htmlType="button" onClick={() => handleSearch()}>
              查询
            </Button>
            <Button htmlType="button" onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>
      </div>
      <div className={styles.table_wrapper} style={{ width: "100%" }} ref={tableWrapperRef}>
        <Table
          bordered
          sticky
          loading={loading}
          dataSource={tableData}
          columns={columns}
          pagination={{
            ...pagination,
            onChange: handlePageChange,
          }}
          scroll={{ x: "max-content", y: tableHeight }}
        />
      </div>

      {modalOpen ? <MixTmplContentModal id={rowId} onCancel={handleModalCancel} onOk={handleModalOk} /> : null}
    </div>
  );
};

export default Tasks;
