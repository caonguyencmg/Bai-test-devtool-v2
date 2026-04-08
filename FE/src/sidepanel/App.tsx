import { useState } from "react";
import { Button, message, Space, Table } from "antd";
import iconImg from '/icon.jpg';
interface ImageData {
  src: string;
  width: number;
  height: number;
  id: number;
}

interface ImageUploadResult {
  id: number;
  error?: string;
}

export default function App() {
  const [data, setData] = useState<ImageData[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const scan = () => {
    chrome.runtime.sendMessage({ type: "FETCH_IMAGES" }, (res: ImageData[]) => {
      const mapped = (res || []).map((item, index) => ({
        ...item,
        id: index + 1
      }));
      setData(mapped);
    });
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      message.success("Copied!");
    } catch {
      message.error("Copy failed!");
    }
  };

  const handleDelete = (id: number) => {
    setData((prev) => prev.filter((item) => item.id !== id));
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys as number[]);
    }
  };

  const handleSaveImgs = async () => {
    const selectedImages = data.filter((item) =>
      selectedRowKeys.includes(item.id)
    );

    try {
      const res = await fetch("http://localhost:5001/image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          selectedImages.map((i) => ({
            url: i.src,
            width: i.width,
            height: i.height
          }))
        )
      });
      
      const result = await res.json();
      result.forEach((item: ImageUploadResult) => {
        if (item.error) {
          setTimeout(() => {
            message.error(`upload failed`);
          }, 300);
        }else{
          setTimeout(() => {
            message.success(`Uploaded successfully!`);
          }, 300);
        }
      });
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      width: 60,
      render: (id: string) => (
        <div
        >
          {id}
        </div>
      )
    },
    {
      title: "Image",
      dataIndex: "src",
      width: 120,
      render: (src: string, record: ImageData) => (
        <>
          <img src={src} width={80} />
          <div>{`${record.width}x${record.height}`}</div>
        </>
      )
    },
    {
      title: "URL",
      dataIndex: "src",
      width: 150,
      render: (text: string) => (
        <div
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden"
          }}
          title={text}
        >
          {text}
        </div>
      )
    },
    {
      title: "Action",
      width: 150,
      render: (_: unknown, record: ImageData) => (
        <Space>
          <Button
            size="small"
            onClick={() => handleCopy(record.src)}
          >
            Copy URL
          </Button>
          <Button
            size="small"
            danger
            onClick={() => handleDelete(record.id)}
          >
            Delete
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 10}}>
      <div style={{display:'flex', gap:12,marginBottom: 12}}>
        <Button onClick={scan} type="primary" ghost>
          <img src={iconImg} style={{width:20}} alt="" />
          Scan Images {data.length > 0 && (<div style={{fontSize:16,display:'flex',alignItems:'center'}}>({data.length}) </div>)}
        </Button>
      
        <Button
          danger
          disabled={selectedRowKeys.length === 0}
          onClick={() => {
            setData((prev) =>
              prev.filter((item) => !selectedRowKeys.includes(item.id))
            );
            setSelectedRowKeys([]);
          }}
        >
          Delete ({selectedRowKeys.length})
        </Button>
        <Button
          type="primary"
          disabled={selectedRowKeys.length === 0}
          onClick={handleSaveImgs}
        >
          Save imgs ({selectedRowKeys.length})
        </Button>
      </div>
      <Table
        rowKey="id"
        dataSource={data}
        columns={columns}
        tableLayout="fixed"
        pagination={false}
        rowSelection={rowSelection}
      />
    </div>
  );
}