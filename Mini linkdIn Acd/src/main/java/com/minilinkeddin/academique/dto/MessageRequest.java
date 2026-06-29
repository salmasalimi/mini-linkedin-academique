package com.minilinkeddin.academique.dto;

public class MessageRequest {
    private Long senderId;
    private Long receiverId;
    private String content;
    private String pieceJointeUrl;
    private String pieceJointeType;
    private String pieceJointeNom;

    // Getters and Setters explicitly to avoid Lombok issues
    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public Long getReceiverId() {
        return receiverId;
    }

    public void setReceiverId(Long receiverId) {
        this.receiverId = receiverId;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getPieceJointeUrl() {
        return pieceJointeUrl;
    }

    public void setPieceJointeUrl(String pieceJointeUrl) {
        this.pieceJointeUrl = pieceJointeUrl;
    }

    public String getPieceJointeType() {
        return pieceJointeType;
    }

    public void setPieceJointeType(String pieceJointeType) {
        this.pieceJointeType = pieceJointeType;
    }

    public String getPieceJointeNom() {
        return pieceJointeNom;
    }

    public void setPieceJointeNom(String pieceJointeNom) {
        this.pieceJointeNom = pieceJointeNom;
    }
}
