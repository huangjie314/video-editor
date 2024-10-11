import React, { useEffect, useRef } from "react";
import styles from "./style.module.less";
import { useState } from "react";
import { useMount } from "ahooks";
import { Button, Form, Input, Select, Table, Space } from "antd";
import { OPEN_STATUS_LIST, MATERIAL_GRAB_STATUS_LIST, MARK_STATUS_LIST, TMPL_AUDIT_STATUS_LIST } from "./config";
import { fetchAnchorList, fetchList } from "./api";
import { AnyObject } from "antd/lib/_util/type";
import CVideo from "src/components/c-video";
import TaskContentModal from "./components/task-content-modal";
import { getConfigByKey } from "src/api/common";
import type { TableColumnsType } from "antd";

const Tasks: React.FC = () => {
  const [rowId, setRowId] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [anchorList, setAnchorList] = useState<any>([]);
  const [videoTopicList, setVideoTopicList] = useState<any>([]);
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
    fetchAnchorList({ searchAll: true }).then((res: Record<string, any>[]) => {
      setAnchorList(
        res.map(item => {
          item.label = item.anchorName;
          item.value = item.anchorId;
          return item;
        }),
      );
    });

    getConfigByKey("video_type").then(res => {
      const videoTopicList = Object.keys(res.video_type).reduce((acc: Record<string, any>[], cur) => {
        acc.push({ value: Number(cur), label: res.video_type[cur] });
        return acc;
      }, []);
      setVideoTopicList(videoTopicList);
    });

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

  const handleSearch = (page = pagination.current) => {
    setLoading(true);
    const values = form.getFieldsValue();
    fetchList({
      ...values,
      page: page,
      size: pagination.pageSize,
    })
      .then(res => {
        const { rows, total } = res;
        setTableData(rows);
        setPagination({ ...pagination, current: page, total });
      })
      .finally(() => {
        setLoading(false);
      });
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
      title: "ID",
      key: "id",
      dataIndex: "id",
      width: 100,
      fixed: "left",
    },
    {
      title: "参考视频",
      key: "referenceVideoUrl",
      dataIndex: "referenceVideoUrl",
      width: 300,
      render: src => {
        return <CVideo src={src} />;
      },
    },
    {
      title: "系统视频",
      key: "previewVideoUrl",
      dataIndex: "previewVideoUrl",
      width: 300,
      render: src => {
        return <CVideo src={src} />;
      },
    },
    {
      title: "模板名称",
      key: "templateName",
      dataIndex: "templateName",
      width: 200,
    },
    {
      title: "选题类型",
      key: "videoTopicType",
      dataIndex: "videoTopicType",
      width: 150,
      render: (_, row) => {
        const { videoTopicType } = row.templateExt;
        return videoTopicList[videoTopicType]?.label;
      },
    },
    {
      title: "素材抓取状态",
      key: "materialSpiderStatus",
      dataIndex: "materialSpiderStatus",
      width: 150,
      render: (_, row) => {
        const { materialSpiderStatus } = row.templateExt;
        return MATERIAL_GRAB_STATUS_LIST.find(item => item.value === materialSpiderStatus)?.label;
      },
    },
    {
      title: "标注状态",
      key: "labelStatus",
      dataIndex: "labelStatus",
      width: 150,
      render: (_, row) => {
        const { labelStatus } = row.templateExt;
        return MARK_STATUS_LIST.find(item => item.value === labelStatus)?.label;
      },
    },
    {
      title: "审核状态",
      key: "auditStatus",
      dataIndex: "auditStatus",
      width: 150,
      render: (_, row) => {
        const { auditStatus } = row.templateExt;
        return TMPL_AUDIT_STATUS_LIST.find(item => item.value === auditStatus)?.label;
      },
    },
    // scriptContentColumn,
    // usageColumn,
    // openStatusColumn,
    // humanUserNameColumn,
    {
      title: "操作",
      key: "operation",
      fixed: "right",
      width: 100,
      render: (_, row) => (
        <Space size="middle">
          <Button type="primary" onClick={() => handleEdit(row)}>
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  const handlePageChange = (page: number) => {
    setPagination({ ...pagination, current: page });
    handleSearch(page);
  };

  const handleModalOk = () => {
    setModalOpen(false);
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
          <FormItem label="状态" name="openStatus">
            <Select options={OPEN_STATUS_LIST} style={{ width: 168 }} placeholder="请选择"></Select>
          </FormItem>
          <FormItem label="数字人" name="humanUserId">
            <Select showSearch optionFilterProp="label" options={anchorList} style={{ width: 168 }} placeholder="请选择"></Select>
          </FormItem>
          <FormItem label="标注状态" name="labelStatus">
            <Select showSearch options={MARK_STATUS_LIST} style={{ width: 168 }} placeholder="请选择"></Select>
          </FormItem>
          <FormItem label="审核状态" name="auditStatus">
            <Select showSearch options={TMPL_AUDIT_STATUS_LIST} style={{ width: 168 }} placeholder="请选择"></Select>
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
      <div className={styles.table_wrapper} ref={tableWrapperRef}>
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
          scroll={{ x: "100vw", y: tableHeight }}
        />
      </div>

      {modalOpen ? (
        <TaskContentModal id={rowId} videoTopicList={videoTopicList} anchorList={anchorList} onCancel={handleModalCancel} onOk={handleModalOk} />
      ) : null}
    </div>
  );
};

export default Tasks;
